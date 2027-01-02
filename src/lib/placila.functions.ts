import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { hasActivePremium } from "@/lib/access";

export const STEVILO_DNI_ZA_ODSTOP = 14;
const uspeh = { ok: true as const };
const napaka = (sporocilo: string) => ({ ok: false as const, sporocilo });

export const stanjePlacil = createServerFn({ method: "GET" }).handler(async () => {
  const { placilaVklopljena } = await import("@/lib/stripe.server");
  return { vklopljena: placilaVklopljena() };
});

export const zacniNakup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((x: unknown) => z.object({ paket: z.enum(["premium", "letno"]) }).parse(x))
  .handler(async ({ data, context }) => {
    const S = await import("@/lib/stripe.server");
    if (!S.placilaVklopljena()) return napaka("Plačila še niso na voljo.");
    const { data: sub } = await context.supabase.from("subscriptions").select("*").eq("user_id", context.userId).maybeSingle();
    if (hasActivePremium(sub)) return { ...napaka("Premium že imaš."), ze: true };
    try {
      return await S.odpriPlacilo({ paket: data.paket, userId: context.userId, email: (context.claims as { email?: string }).email, customer: sub?.stripe_customer_id });
    } catch (e) {
      console.error("zacniNakup", e instanceof Error ? e.message : "napaka");
      return napaka("Plačila ni bilo mogoče odpreti. Poskusi znova.");
    }
  });

/** Nakup takoj po registraciji, ko e-naslov še ni potrjen in seje zato še ni. */
export const zacniNakupGosta = createServerFn({ method: "POST" })
  .inputValidator((x: unknown) => z.object({ paket: z.enum(["premium", "letno"]), userId: z.string().uuid(), email: z.string().email().max(255) }).parse(x))
  .handler(async ({ data }) => {
    const S = await import("@/lib/stripe.server");
    if (!S.placilaVklopljena()) return napaka("Plačila še niso na voljo.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: u } = await supabaseAdmin.auth.admin.getUserById(data.userId);
    // Samo za nov, še nepotrjen račun z istim e-naslovom; vsi drugi se najprej prijavijo.
    if (!u?.user || u.user.email_confirmed_at || u.user.email?.toLowerCase() !== data.email.toLowerCase()) return napaka("Za nadaljevanje se prijavi.");
    try {
      return await S.odpriPlacilo({ paket: data.paket, userId: data.userId, email: data.email, gost: true });
    } catch (e) {
      console.error("zacniNakupGosta", e instanceof Error ? e.message : "napaka");
      return napaka("Plačila ni bilo mogoče odpreti. Poskusi znova.");
    }
  });

/** Takoj po plačilu v oknu. Oznaka seje je znana le kupcu, odgovor pa ne razkrije ničesar o njem. */
export const potrdiNakupGosta = createServerFn({ method: "POST" })
  .inputValidator((x: unknown) => z.object({ seja: z.string().regex(/^cs_[A-Za-z0-9_]+$/).max(200) }).parse(x))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const S = await import("@/lib/stripe.server");
    try {
      const seja = await S.stripe("GET", `checkout/sessions/${data.seja}`);
      if (seja.status !== "complete") return { ok: false };
      await S.uskladiNakup(seja);
      return { ok: true };
    } catch (e) {
      console.error("potrdiNakupGosta", e instanceof Error ? e.message : "napaka");
      return { ok: false };
    }
  });

/** Po vrnitvi s plačila dostop odpremo takoj, tudi če obvestilo še potuje. */
export const potrdiNakup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((x: unknown) => z.object({ seja: z.string().regex(/^cs_[A-Za-z0-9_]+$/).max(200) }).parse(x))
  .handler(async ({ data, context }) => {
    const S = await import("@/lib/stripe.server");
    try {
      const seja = await S.stripe("GET", `checkout/sessions/${data.seja}`);
      if (seja.metadata?.user_id !== context.userId || seja.status !== "complete") return napaka("Plačilo še ni potrjeno.");
      await S.uskladiNakup(seja);
      return uspeh;
    } catch (e) {
      console.error("potrdiNakup", e instanceof Error ? e.message : "napaka");
      return napaka("Plačilo še preverjamo. Dostop se bo odprl sam.");
    }
  });

export const nastaviObnavljanje = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((x: unknown) => z.object({ odpovej: z.boolean() }).parse(x))
  .handler(async ({ data, context }) => {
    const { data: sub } = await context.supabase.from("subscriptions").select("stripe_subscription_id, plan_type").eq("user_id", context.userId).maybeSingle();
    if (!sub?.stripe_subscription_id || sub.plan_type !== "premium_monthly") return napaka("Nimaš aktivne naročnine.");
    const S = await import("@/lib/stripe.server");
    try {
      await S.stripe("POST", `subscriptions/${encodeURIComponent(sub.stripe_subscription_id)}`, { cancel_at_period_end: data.odpovej });
      await S.uskladiNarocnino(sub.stripe_subscription_id);
      return uspeh;
    } catch (e) {
      console.error("nastaviObnavljanje", e instanceof Error ? e.message : "napaka");
      return napaka("Spremembe ni bilo mogoče shraniti. Poskusi znova.");
    }
  });

/** Zabeleži odstop od nakupa. Denar vrne skrbnik v Stripu. */
export const odstopiOdNakupa = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any; // eslint-disable-line @typescript-eslint/no-explicit-any
    const { data: sub } = await db.from("subscriptions").select("*").eq("user_id", context.userId).maybeSingle();
    if (!sub?.purchased_at || sub.plan_type === "free") return napaka("Ni nakupa, od katerega bi bilo mogoče odstopiti.");
    if (Date.now() - new Date(sub.purchased_at).getTime() > STEVILO_DNI_ZA_ODSTOP * 86_400_000) return napaka("Rok za odstop je potekel.");
    if (sub.stripe_subscription_id) {
      const S = await import("@/lib/stripe.server");
      try {
        await S.stripe("POST", `subscriptions/${encodeURIComponent(sub.stripe_subscription_id)}`, { cancel_at_period_end: true });
      } catch (e) {
        console.error("odstopiOdNakupa", e instanceof Error ? e.message : "napaka");
      }
    }
    const { error } = await db.from("subscriptions").update({ withdrawal_requested_at: new Date().toISOString(), cancel_at_period_end: !!sub.stripe_subscription_id }).eq("user_id", context.userId);
    return error ? napaka("Zahteve ni bilo mogoče shraniti. Poskusi znova.") : uspeh;
  });

/** Ustavi naročnino in izbriše račun z vsemi podatki. */
export const izbrisiRacun = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: sub, error: e0 } = await supabaseAdmin.from("subscriptions").select("stripe_subscription_id").eq("user_id", context.userId).maybeSingle();
    if (e0) return napaka("Računa ni bilo mogoče izbrisati. Poskusi znova.");
    if (sub?.stripe_subscription_id) {
      const S = await import("@/lib/stripe.server");
      try {
        const s = await S.stripe("GET", `subscriptions/${encodeURIComponent(sub.stripe_subscription_id)}`);
        if (s.status !== "canceled") await S.stripe("DELETE", `subscriptions/${encodeURIComponent(sub.stripe_subscription_id)}`);
      } catch (e) {
        console.error("izbrisiRacun", e instanceof Error ? e.message : "napaka");
        return napaka("Naročnine ni bilo mogoče ustaviti, zato računa še nismo izbrisali. Poskusi znova.");
      }
    }
    const email = (context.claims as { email?: string }).email?.toLowerCase();
    const { error } = await supabaseAdmin.auth.admin.deleteUser(context.userId);
    if (error) {
      console.error("izbrisiRacun", error.message);
      return napaka("Računa ni bilo mogoče izbrisati. Piši nam na hello@carify.app.");
    }
    if (email) await supabaseAdmin.from("leads").delete().eq("email", email);
    return uspeh;
  });

export type Nakup = { id: string; plan_type: string; purchased_at: string | null; withdrawal_requested_at: string | null; stripe_customer_id: string | null };

/** Seznam nakupov za skrbnika: samo polja, ki jih pokaže skrbniška stran. */
export const seznamNakupov = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Nakup[]> => {
    const { data: admin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (admin !== true) throw new Error("Unauthorized");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("subscriptions")
      .select("id, plan_type, purchased_at, withdrawal_requested_at, stripe_customer_id")
      .neq("plan_type", "free")
      .order("purchased_at", { ascending: false });
    if (error) throw new Error("Nakupov ni bilo mogoče naložiti.");
    return (data ?? []) as unknown as Nakup[];
  });
