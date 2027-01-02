import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { KLJUC_DOSTOPA } from "@/components/player/use-access";
import { supabase } from "@/integrations/supabase/client";
import { captureLead, zapisiZanimanje } from "@/lib/leads.functions";
import { PAKETA, type Paket } from "@/lib/paketi";
import { potrdiNakupGosta, stanjePlacil, zacniNakup, zacniNakupGosta } from "@/lib/placila.functions";
import { Okno } from "./Okna";
import { napakaPrijave, preberi } from "./podatki";

type StripeObrazec = { mount: (e: HTMLElement) => void; destroy: () => void };
type StripeJs = (kljuc: string) => { createEmbeddedCheckoutPage: (o: { fetchClientSecret: () => Promise<string>; onComplete: () => void }) => Promise<StripeObrazec> };
type Seja = { seja: string; skrivnost: string; kljuc: string };

let nalaganje: Promise<StripeJs> | undefined;
/** Stripe zahteva, da njegovo skripto naložimo z njegovega naslova. Naložimo jo šele, ko se kdo odloči za nakup. */
function naloziStripe() {
  return (nalaganje ??= new Promise<StripeJs>((da, ne) => {
    const s = document.createElement("script");
    s.src = "https://js.stripe.com/dahlia/stripe.js";
    s.onload = () => { const S = (window as unknown as { Stripe?: StripeJs }).Stripe; if (S) da(S); else ne(new Error("stripe")); };
    s.onerror = () => { nalaganje = undefined; s.remove(); ne(new Error("stripe")); };
    document.head.append(s);
  }));
}

function Placilo({ s, onKonec, onNapaka }: { s: Seja; onKonec: () => void; onNapaka: () => void }) {
  const mesto = useRef<HTMLDivElement>(null);
  const k = useRef({ onKonec, onNapaka });
  k.current = { onKonec, onNapaka };
  useEffect(() => {
    let ziv = true;
    let o: StripeObrazec | undefined;
    naloziStripe()
      .then((S) => (ziv ? S(s.kljuc).createEmbeddedCheckoutPage({ fetchClientSecret: async () => s.skrivnost, onComplete: () => k.current.onKonec() }) : undefined))
      .then((x) => { if (!x) return; if (!ziv || !mesto.current) return x.destroy(); o = x; x.mount(mesto.current); })
      .catch(() => ziv && k.current.onNapaka());
    return () => { ziv = false; o?.destroy(); };
  }, [s]);
  return <div ref={mesto} className="cf-placilo"><p>Odpiramo varno plačilo …</p></div>;
}

export type PonudbaNakupa = { naslov?: string; opis?: string; paket?: Paket; takoj?: boolean };

/** Nakup na enem mestu: paket, račun in plačilo brez odhoda s strani. Uporabljajo ga prva stran, knjižnica, načrt in aplikacija. */
export function Nakup({ naslov = "Odkleni celoten Carify.", opis, paket: zacetni = "letno", takoj, onZapri, onUspeh, gumbUspeh = "Začni" }: PonudbaNakupa & { onZapri: () => void; onUspeh: () => void; gumbUspeh?: string }) {
  const qc = useQueryClient();
  const [paket, setPaket] = useState<Paket>(zacetni);
  const [prijavljen, setPrijavljen] = useState<boolean | null>(null);
  const [prijava, setPrijava] = useState(false);
  const [dela, setDela] = useState(false);
  const [seja, setSeja] = useState<Seja | null>(null);
  const [konec, setKonec] = useState<"" | "odprto" | "prijava" | "caka">("");
  const gost = useRef<{ email: string; geslo: string; id: string } | null>(null);
  const stanje = useServerFn(stanjePlacil);
  const nakup = useServerFn(zacniNakup);
  const nakupGosta = useServerFn(zacniNakupGosta);
  const potrdi = useServerFn(potrdiNakupGosta);
  const zanimanje = useServerFn(zapisiZanimanje);
  const lead = useServerFn(captureLead);
  const placila = useQuery({ queryKey: ["cf-placila"], queryFn: () => stanje(), staleTime: 300_000 });
  const vklopljena = placila.data?.vklopljena === true;
  const p = PAKETA[paket];
  const letno = paket === "letno";

  useEffect(() => void supabase.auth.getSession().then(({ data }) => setPrijavljen(!!data.session)).catch(() => setPrijavljen(false)), []);
  // Skripto pripravimo že med izpolnjevanjem, da se plačilo odpre takoj.
  useEffect(() => { if (vklopljena) void naloziStripe().catch(() => undefined); }, [vklopljena]);

  const odpriPlacilo = useCallback(async (r: Awaited<ReturnType<typeof nakup>>) => {
    if (!r.ok) {
      if ("ze" in r && r.ze) { await qc.invalidateQueries({ queryKey: KLJUC_DOSTOPA }); return setKonec("odprto"); }
      return void toast.error(r.sporocilo);
    }
    if ("url" in r) return window.location.assign(r.url);
    setSeja(r);
  }, [qc]);

  const placajPrijavljen = useCallback(async () => odpriPlacilo(await nakup({ data: { paket } })), [nakup, odpriPlacilo, paket]);

  const naprej = async (e?: FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    if (dela || prijavljen === null || placila.isLoading) return;
    const f = e ? new FormData(e.currentTarget) : null;
    const email = String(f?.get("email") ?? "").trim().toLowerCase();
    const geslo = String(f?.get("geslo") ?? "");
    setDela(true);
    try {
      if (!vklopljena) {
        const r = prijavljen ? await zanimanje({ data: { paket } }) : await lead({ data: { email, source: "premium", paket } });
        if (!r.ok) return void toast.error("Ni uspelo. Poskusi znova.");
        toast.success("Zapisano. Ko bo nakup mogoč, ti pišemo na e-naslov.");
        return onZapri();
      }
      if (prijavljen) return await placajPrijavljen();
      if (prijava) {
        const { error } = await supabase.auth.signInWithPassword({ email, password: geslo });
        if (error) return void toast.error(napakaPrijave(error.message));
        setPrijavljen(true);
        return await placajPrijavljen();
      }
      if (gost.current?.email !== email || gost.current.geslo !== geslo) {
        const { data, error } = await supabase.auth.signUp({ email, password: geslo, options: { data: { onboarding: { odgovori: preberi().odgovori } }, emailRedirectTo: `${window.location.origin}/app` } });
        // Pri že obstoječem računu strežnik vrne napako ali uporabnika brez identitete.
        if ((error && /already registered|already exists/i.test(error.message)) || (data.user && !data.session && !data.user.identities?.length)) {
          const poskus = await supabase.auth.signInWithPassword({ email, password: geslo });
          if (!poskus.error) { setPrijavljen(true); return await placajPrijavljen(); }
          setPrijava(true);
          return void toast("Ta e-naslov že ima račun. Vpiši geslo zanj.");
        }
        if (error || !data.user) return void toast.error(napakaPrijave(error?.message ?? ""));
        if (data.session) { setPrijavljen(true); return await placajPrijavljen(); }
        gost.current = { email, geslo, id: data.user.id };
      }
      await odpriPlacilo(await nakupGosta({ data: { paket, email, userId: gost.current!.id } }));
    } catch {
      toast.error("Ni uspelo. Poskusi znova.");
    } finally {
      setDela(false);
    }
  };

  // Iz aplikacije, kjer je paket že izbran, gremo naravnost na plačilo.
  const sprozeno = useRef(false);
  useEffect(() => {
    if (!takoj || sprozeno.current || !prijavljen || !vklopljena) return;
    sprozeno.current = true;
    setDela(true);
    void placajPrijavljen().catch(() => toast.error("Ni uspelo. Poskusi znova.")).finally(() => setDela(false));
  }, [takoj, prijavljen, vklopljena, placajPrijavljen]);

  const placano = async () => {
    const id = seja!.seja;
    setSeja(null);
    setDela(true);
    let ok = false;
    for (let i = 0; i < 4 && !ok; i++) {
      if (i) await new Promise((r) => window.setTimeout(r, 1500));
      ok = (await potrdi({ data: { seja: id } }).catch(() => ({ ok: false }))).ok;
    }
    let notri = prijavljen === true;
    if (!notri && gost.current && ok) notri = !(await supabase.auth.signInWithPassword({ email: gost.current.email, password: gost.current.geslo })).error;
    await qc.invalidateQueries({ queryKey: KLJUC_DOSTOPA });
    setDela(false);
    setKonec(!ok ? "caka" : notri ? "odprto" : "prijava");
  };

  if (konec) return (
    <Okno cez naslov={konec === "caka" ? "Plačilo je oddano." : "Premium je odprt."} onZapri={konec === "odprto" ? onUspeh : onZapri}>
      <p>{konec === "odprto" ? "Vse vaje so zdaj tvoje." : konec === "prijava" ? "Hvala. Prijavi se z geslom, ki ga že imaš za Carify. Če ga ne veš, ga pri prijavi nastaviš na novo." : "Potrditev lahko traja minuto. Premium se odpre sam, drugega plačila ne potrebuješ."}</p>
      {konec === "prijava" ? <a href="/auth" className="cf-gumb">Prijavi se</a> : <button type="button" className="cf-gumb" onClick={konec === "odprto" ? onUspeh : onZapri}>{konec === "odprto" ? gumbUspeh : "V redu"}</button>}
    </Okno>
  );
  if (seja) return (
    <Okno cez naslov="Plačilo" onZapri={() => undefined}>
      <Placilo s={seja} onKonec={() => void placano()} onNapaka={() => { setSeja(null); toast.error("Plačila ni bilo mogoče odpreti. Preveri povezavo in poskusi znova."); }} />
      <button type="button" className="cf-tiho" onClick={() => setSeja(null)}>Nazaj</button>
    </Okno>
  );
  const obnova = `${p.cena} na ${letno ? "leto" : "mesec"}. Naročnina se samodejno obnavlja, odpoveš jo lahko kadar koli.`;
  return (
    <Okno cez naslov={naslov} onZapri={onZapri}>
      {opis && <p>{opis}</p>}
      <ul className="cf-dobis">{["Vse meditacije in zvoki", "Vse dihalne vaje, joga in raztezanje", "Pogovor s Caro, umetno inteligenco"].map((t) => <li key={t}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFE3B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{t}</li>)}</ul>
      <form onSubmit={(e) => void naprej(e)}>
        <div role="radiogroup" aria-label="Paket" className="cf-izbirapaketa">
          {(["letno", "premium"] as const).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={paket === k} onClick={() => setPaket(k)}>
              <span>{k === "letno" ? "Letno" : "Mesečno"}<small>{k === "letno" ? "4,17 € na mesec" : "Odpoveš kadar koli"}</small></span><b>{PAKETA[k].cena}</b>
            </button>
          ))}
        </div>
        {prijavljen === false && <>
          <input name="email" type="email" required autoComplete="email" aria-label="E-naslov" placeholder="E-naslov" defaultValue={preberi().email ?? ""} />
          {vklopljena && <input name="geslo" type="password" required minLength={prijava ? 1 : 8} autoComplete={prijava ? "current-password" : "new-password"} aria-label="Geslo" placeholder={prijava ? "Geslo" : "Geslo, najmanj 8 znakov"} />}
        </>}
        <button type="submit" className="cf-gumb" disabled={dela || prijavljen === null || placila.isLoading}>{dela ? "Trenutek …" : vklopljena ? "Nadaljuj na plačilo" : "Obvesti me, ko bo na voljo"}</button>
        <p className="cf-drobno">{vklopljena ? <>{obnova} V 14 dneh lahko odstopiš od nakupa. Veljajo <a href="/pogoji" target="_blank" rel="noreferrer">pogoji uporabe</a> in <a href="/zasebnost" target="_blank" rel="noreferrer">politika zasebnosti</a>.</> : "Premium še pripravljamo. Zdaj ne plačaš ničesar."}</p>
      </form>
      {vklopljena && prijavljen === false && <button type="button" className="cf-tiho" onClick={() => setPrijava(!prijava)}>{prijava ? "Nimam še računa" : "Že imam račun"}</button>}
      <button type="button" className="cf-tiho" onClick={onZapri}>Ne zdaj</button>
    </Okno>
  );
}

/** Po vaji brez računa: najprej Premium, brezplačna pot pa ostane vidna in enakovredno dosegljiva. */
export function PoVaji({ naslov, opis, onPremium, onPonovi, onZapri }: { naslov: string; opis: string; onPremium: () => void; onPonovi?: () => void; onZapri: () => void }) {
  return (
    <Okno cez naslov={naslov} onZapri={onZapri}>
      <p>{opis}</p>
      <button type="button" className="cf-gumb" onClick={onPremium}>Odkleni vse vaje</button>
      <a href="/onboarding" className="cf-gumb cf-obris">Nadaljuj brezplačno</a>
      {onPonovi ? <button type="button" className="cf-tiho" onClick={onPonovi}>Še en krog</button> : <button type="button" className="cf-tiho" onClick={onZapri}>Nazaj na vaje</button>}
    </Okno>
  );
}
