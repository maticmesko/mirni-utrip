// Stripe brez knjižnice: samo klici, ki jih Carify potrebuje. Ključa nikoli ne beležimo.
type Objekt = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export const PAKETA = {
  premium: { lookup: "carify_premium_mesecno_699", ime: "Carify Premium", znesek: 699, mesecno: true },
  dozivljenjsko: { lookup: "carify_dozivljenjsko_8900", ime: "Carify, doživljenjski dostop", znesek: 8900, mesecno: false },
} as const;
export type Paket = keyof typeof PAKETA;

/** Nakup je mogoč šele, ko sta nastavljena ključ in podpis obvestil. */
export const placilaVklopljena = () => !!process.env.STRIPE_SECRET_KEY && !!process.env.STRIPE_WEBHOOK_SECRET;

export function vObrazec(o: Objekt, predpona = ""): [string, string][] {
  return Object.entries(o).flatMap(([k, v]): [string, string][] => {
    const kljuc = predpona ? `${predpona}[${k}]` : k;
    if (v === undefined || v === null) return [];
    return typeof v === "object" ? vObrazec(v as Objekt, kljuc) : [[kljuc, String(v)]];
  });
}

export async function stripe(metoda: "GET" | "POST" | "DELETE", pot: string, telo: Objekt = {}, enkrat?: string): Promise<Objekt> {
  const podatki = new URLSearchParams(vObrazec(telo)).toString();
  const r = await fetch(`https://api.stripe.com/v1/${pot}${metoda === "GET" && podatki ? `?${podatki}` : ""}`, {
    method: metoda,
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
      ...(enkrat ? { "Idempotency-Key": enkrat } : {}),
    },
    signal: AbortSignal.timeout(20_000),
    ...(metoda === "GET" ? {} : { body: podatki }),
  });
  const j = (await r.json()) as Objekt;
  if (!r.ok) throw new Error(`Stripe ${r.status} ${j.error?.code ?? j.error?.type ?? ""}`);
  return j;
}

/** Ceno poišče po stalnem imenu; ob prvem nakupu jo ustvari. */
export async function cena(p: Paket): Promise<string> {
  const x = PAKETA[p];
  const najdene = await stripe("GET", "prices", { lookup_keys: { 0: x.lookup }, active: true, limit: 1 });
  if (najdene.data?.[0]) return najdene.data[0].id as string;
  const nova = await stripe("POST", "prices", {
    currency: "eur", unit_amount: x.znesek, lookup_key: x.lookup, tax_behavior: "inclusive", product_data: { name: x.ime },
    ...(x.mesecno ? { recurring: { interval: "month" } } : {}),
  }, `cena-${x.lookup}`);
  return nova.id as string;
}

/** Preveri podpis Stripe-Signature (HMAC SHA-256, največ pet minut star). */
export async function veljavenPodpis(telo: string, glava: string | null, skrivnost: string, zdaj = Date.now()) {
  const deli = (glava ?? "").split(",").map((x) => x.split("=") as [string, string]);
  const t = deli.find(([k]) => k === "t")?.[1];
  const podpisi = deli.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!t || !podpisi.length || Math.abs(zdaj / 1000 - Number(t)) > 300) return false;
  const e = new TextEncoder();
  const k = await crypto.subtle.importKey("raw", e.encode(skrivnost), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = [...new Uint8Array(await crypto.subtle.sign("HMAC", k, e.encode(`${t}.${telo}`)))].map((b) => b.toString(16).padStart(2, "0")).join("");
  return podpisi.some((p) => {
    if (p.length !== mac.length) return false;
    let d = 0;
    for (let i = 0; i < mac.length; i++) d |= p.charCodeAt(i) ^ mac.charCodeAt(i);
    return d === 0;
  });
}

const idOd = (x: unknown) => (typeof x === "string" ? x : ((x as Objekt | null)?.id as string | undefined)) ?? null;

async function baza() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as any; // eslint-disable-line @typescript-eslint/no-explicit-any
}
async function shrani(userId: string, podatki: Objekt) {
  const db = await baza();
  const { error } = await db.from("subscriptions").upsert({ user_id: userId, ...podatki }, { onConflict: "user_id" });
  if (error) throw new Error(`subscriptions: ${error.message}`);
}
async function vrstica(userId: string): Promise<Objekt | null> {
  const db = await baza();
  const { data, error } = await db.from("subscriptions").select("*").eq("user_id", userId).maybeSingle();
  if (error) throw new Error(`subscriptions: ${error.message}`);
  return data;
}

/** Stanje naročnine vedno prebere iz Stripa, zato vrstni red obvestil ni pomemben. */
export async function uskladiNarocnino(subId: string) {
  const s = await stripe("GET", `subscriptions/${encodeURIComponent(subId)}`);
  const userId = s.metadata?.user_id as string | undefined;
  if (!userId) return; // naročnina drugega izdelka
  const prej = await vrstica(userId);
  if (prej?.plan_type === "lifetime") return;
  const ziva = ["active", "trialing", "past_due"].includes(s.status);
  // Zakasnjeno obvestilo o stari naročnini ne sme povoziti nove.
  if (!ziva && prej?.stripe_subscription_id && prej.stripe_subscription_id !== s.id) return;
  const konec = (s.current_period_end ?? s.items?.data?.[0]?.current_period_end) as number | undefined;
  await shrani(userId, ziva
    ? {
        plan_type: "premium_monthly", status: "active", stripe_customer_id: idOd(s.customer), stripe_subscription_id: s.id,
        // Pri neuspelem plačilu ostane dostop do konca plačanega obdobja, sicer dodamo dan za obnovitev.
        expires_at: s.status === "past_due" ? (prej?.expires_at ?? new Date().toISOString()) : konec ? new Date(konec * 1000 + 86_400_000).toISOString() : null,
        cancel_at_period_end: !!s.cancel_at_period_end || !!s.cancel_at, purchased_at: new Date(s.created * 1000).toISOString(),
        ...(prej?.stripe_subscription_id !== s.id ? { withdrawal_requested_at: null } : {}),
      }
    : { plan_type: "free", status: "active", expires_at: null, cancel_at_period_end: false });
}

export async function uskladiNakup(seja: Objekt) {
  const userId = seja.metadata?.user_id as string | undefined;
  if (!userId || seja.metadata?.app !== "carify") return;
  if (seja.mode === "subscription") {
    const id = idOd(seja.subscription);
    if (id) await uskladiNarocnino(id);
    return;
  }
  if (seja.payment_status !== "paid") return;
  // Stara potrditvena povezava po vračilu denarja ne sme znova odpreti dostopa.
  const pi = idOd(seja.payment_intent);
  if (pi) {
    const p = await stripe("GET", `payment_intents/${encodeURIComponent(pi)}`, { expand: { 0: "latest_charge" } });
    if (p.latest_charge?.refunded) return;
  }
  // Ob doživljenjskem nakupu se mesečna naročnina ne obnovi več.
  const prej = await vrstica(userId);
  if (prej?.plan_type === "premium_monthly" && prej.stripe_subscription_id) {
    await stripe("DELETE", `subscriptions/${encodeURIComponent(prej.stripe_subscription_id)}`).catch((e) => console.error("Stripe: stare naročnine ni bilo mogoče ustaviti", e));
  }
  const kupljeno = new Date((seja.created as number) * 1000).toISOString();
  const istiNakup = !!prej?.purchased_at && new Date(prej.purchased_at).getTime() === new Date(kupljeno).getTime();
  await shrani(userId, {
    plan_type: "lifetime", status: "active", expires_at: null, cancel_at_period_end: false, stripe_customer_id: idOd(seja.customer), stripe_subscription_id: null,
    purchased_at: kupljeno, ...(istiNakup ? {} : { withdrawal_requested_at: null }),
  });
}

/** Celotno vračilo doživljenjskega nakupa zapre dostop. */
export async function uskladiVracilo(placilo: Objekt) {
  const pi = idOd(placilo.payment_intent);
  if (!placilo.refunded || !pi) return;
  const p = await stripe("GET", `payment_intents/${encodeURIComponent(pi)}`);
  if (p.metadata?.app !== "carify" || !p.metadata?.user_id) return;
  const prej = await vrstica(p.metadata.user_id);
  if (prej?.plan_type === "lifetime") await shrani(p.metadata.user_id, { plan_type: "free", status: "active", expires_at: null });
}
