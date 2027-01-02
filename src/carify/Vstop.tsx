import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useAccess } from "@/components/player/use-access";
import { hasActivePremium } from "@/lib/access";
import { supabase } from "@/integrations/supabase/client";
import { javniKatalog } from "@/lib/katalog.functions";
import { Ogrodje } from "./Ogrodje";
import { Uvod } from "./pogledi/Zasloni";
import { Logo } from "./Logo";
import { NIC_POSEBNEGA } from "@/lib/anketa";
import { Nakup } from "./Nakup";
import { Priprava, TedenskiNacrt } from "./TedenskiNacrt";
import { novoSeme, pogledNacrta, sestaviNacrt } from "./nacrt";
import { ANKETA, baza, jePripravljena, napakaPrijave, pil, povzetek, preberi, zapisi, type Odgovori, type Vsebina } from "./podatki";

export function Okvir({ naslov, opis, children }: { naslov: string; opis?: string; children: ReactNode }) {
  return (
    <Ogrodje prizor="vecer" lega={[41, 0.72, 1, 0.1]}>
      <main className="cf-vstop vst">
        <Link to="/" aria-label="Carify, na prvo stran"><Logo /></Link>
        <h1>{naslov}</h1>
        {opis && <p>{opis}</p>}
        <div className="cf-plosca">{children}</div>
      </main>
    </Ogrodje>
  );
}
export function Polje({ oznaka, ...p }: { oznaka: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <label className="cf-polje"><span>{oznaka}</span><input {...p} /></label>;
}

export function Registracija({ onNazaj }: { onNazaj?: () => void }) {
  const navigate = useNavigate();
  const [dela, setDela] = useState(false);
  const [poslano, setPoslano] = useState("");
  const poslji = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim();
    setDela(true);
    const { data, error } = await supabase.auth.signUp({
      email, password: String(f.get("geslo")),
      options: { data: { full_name: String(f.get("ime")).trim(), onboarding: { odgovori: preberi().odgovori } }, emailRedirectTo: `${window.location.origin}/app` },
    });
    setDela(false);
    if (error) return void toast.error(napakaPrijave(error.message));
    if (data.session) return void navigate({ to: "/app", replace: true });
    setPoslano(email);
  };
  if (poslano) return <Okvir naslov="Preveri e-pošto." opis={`Na ${poslano} smo poslali povezavo za potrditev računa. Poglej tudi med neželeno pošto.`}><Link to="/auth" className="cf-gumb">Nazaj na prijavo</Link></Okvir>;
  return (
    <Okvir naslov="Ustvari svoj račun." opis="Brezplačno in brez plačilne kartice.">
      <form onSubmit={poslji}>
        <Polje oznaka="Ime" name="ime" required maxLength={60} autoComplete="given-name" />
        <Polje oznaka="E-naslov" name="email" type="email" required autoComplete="email" defaultValue={preberi().email ?? ""} />
        <Polje oznaka="Geslo (najmanj 8 znakov)" name="geslo" type="password" required minLength={8} autoComplete="new-password" />
        <p className="cf-drobno">Z registracijo sprejmeš <a href="/pogoji" target="_blank" rel="noreferrer">pogoje uporabe</a>. Kako ravnamo s podatki, piše v <a href="/zasebnost" target="_blank" rel="noreferrer">politiki zasebnosti</a>.</p>
        <button type="submit" className="cf-gumb" disabled={dela}>{dela ? "Trenutek …" : "Ustvari račun"}</button>
      </form>
      {onNazaj ? <button type="button" className="cf-tiho" onClick={onNazaj}>Nazaj</button> : <Link to="/auth" className="cf-tiho">Že imam račun</Link>}
    </Okvir>
  );
}

const PRIPRAVA = ANKETA.length;
type Osnutek = Odgovori & { br: number[]; zv: number[] };
/** Nič ni izbrano vnaprej, sicer bi rezultati ankete kazali privzete odgovore. */
const NEIZBRANO: Osnutek = { n: -1, br: [], kd: -1, dl: -1, iz: -1, zv: [] };
const osnutek = (o?: Odgovori | null): Osnutek => (o ? { n: o.n, br: o.br ?? [], kd: o.kd, dl: o.dl, iz: o.iz, zv: o.zv ?? [] } : NEIZBRANO);

/** Vprašanja, priprava, sedemdnevni načrt in račun. Prijavljen uporabnik po načrtu nadaljuje v aplikacijo. */
export function Anketa() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [ko, setKo] = useState(0);
  const [o, setO] = useState<Osnutek>(() => osnutek(preberi().odgovori));
  const [seme, setSeme] = useState(novoSeme);
  const [prijavljen, setPrijavljen] = useState(false);
  const [nakup, setNakup] = useState<Vsebina | null>(null);
  const dostop = useAccess();
  const premium = dostop.data?.isAdmin === true || hasActivePremium(dostop.data?.sub);
  const katalog = useServerFn(javniKatalog);
  useEffect(() => void supabase.auth.getSession().then(async ({ data }) => {
    const id = data.session?.user.id;
    setPrijavljen(!!id);
    if (!id || preberi().odgovori) return;
    // Kdor spreminja načrt, začne pri svojih zadnjih odgovorih.
    const { data: p } = await baza.from("profiles").select("onboarding_answers").eq("user_id", id).maybeSingle();
    if (p?.onboarding_answers) setO((x) => (x === NEIZBRANO ? osnutek(p.onboarding_answers) : x));
  }), []);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("paket");
    if (p === "premium" || p === "letno") zapisi({ paket: p });
  }, []);
  const vsebine = useQuery({ queryKey: ["cf-nacrt"], queryFn: async (): Promise<Vsebina[]> => katalog() });
  const vse = useMemo(() => (vsebine.data ?? []).filter(jePripravljena), [vsebine.data]);
  const odgovori = useMemo<Odgovori>(() => ({ ...o, s: seme }), [o, seme]);
  const dnevi = useMemo(() => (ko > PRIPRAVA ? pogledNacrta(sestaviNacrt(vse, odgovori, { premium }), vse, []) : []), [ko, vse, odgovori, premium]);
  const naprej = () => {
    zapisi({ odgovori });
    if (!prijavljen && !dostop.data?.sub) return setKo(PRIPRAVA + 2);
    qc.removeQueries({ queryKey: ["cf-profil"] });
    void navigate({ to: "/app" });
  };
  if (ko === PRIPRAVA + 2) return <Registracija onNazaj={() => setKo(o.n < 0 || o.iz < 0 ? 0 : PRIPRAVA + 1)} />;
  if (ko >= PRIPRAVA) return (
    <Ogrodje prizor="vecer" lega={ko === PRIPRAVA ? [39, 0.72, 1, 0.3] : [38, 0.8, 0.5, 0.5]}>
      <main className="vst cf-zaslon" key={ko}>
        {ko === PRIPRAVA
          ? <Priprava o={odgovori} stevilo={vse.length} pripravljeno={vsebine.isSuccess && vse.length > 0} napaka={vsebine.isError || (vsebine.isSuccess && !vse.length)} onPonovi={() => void vsebine.refetch()} onKonec={() => setKo(PRIPRAVA + 1)} />
          : <TedenskiNacrt naslov="Tvoj prvi teden." opis={povzetek(odgovori)} dnevi={dnevi} zaklenjena={(i) => i.is_premium && !premium} onVaja={(i) => { if (!i.is_premium || premium) return naprej(); zapisi({ odgovori }); setNakup(i); }} gumb={{ t: prijavljen ? "Začni" : "Shrani moj načrt", go: naprej }} onSpremeni={() => setKo(0)} />}
        {nakup && <Nakup naslov="Odkleni svoj načrt." opis={`${nakup.title} in druge vaje z oznako Premium se odprejo takoj.`} gumbUspeh="Odpri moj načrt" onZapri={() => setNakup(null)} onUspeh={() => { zapisi({ odgovori }); qc.removeQueries({ queryKey: ["cf-profil"] }); void navigate({ to: "/app" }); }} />}
      </main>
    </Ogrodje>
  );
  const A = ANKETA[ko]!;
  const izbrano = (i: number) => { const x = o[A.k]; return Array.isArray(x) ? x.includes(i) : x === i; };
  const izberi = (i: number) => setO((x) => {
    const zdaj = x[A.k];
    if (!Array.isArray(zdaj)) return { ...x, [A.k]: i };
    if (zdaj.includes(i)) return { ...x, [A.k]: zdaj.filter((y) => y !== i) };
    // »Nič posebnega« se izključuje z drugimi odgovori.
    const sama = A.k === "br" && i === NIC_POSEBNEGA;
    return { ...x, [A.k]: sama ? [i] : [...zdaj.filter((y) => A.k !== "br" || y !== NIC_POSEBNEGA), i].sort() };
  });
  const zadnje = ko === PRIPRAVA - 1;
  return (
    <Ogrodje prizor="vecer" lega={[39, 0.72, 1, 0.06]}>
      <main className="vst cf-zaslon" key={ko}>
        <Uvod v={{
          aV: A.t, aP: A.p, vec: A.vec, caka: !A.vec && (o[A.k] as number) < 0,
          aG: zadnje ? "Pripravi moj načrt" : "Naprej", aN: ko ? "Nazaj" : prijavljen ? "Zapri" : "Preskoči", koT: `Vprašanje ${ko + 1} od ${PRIPRAVA}`,
          ank: A.m.map((t, i) => ({ t, go: () => izberi(i), ...pil(izbrano(i)) })),
          pike: ANKETA.map((_, i) => ({ w: i === ko ? "24px" : "8px", o: i <= ko ? 1 : 0.4 })),
          aNaprej: () => { if (zadnje) setSeme(novoSeme()); setKo(ko + 1); },
          aNazaj: () => (ko ? setKo(ko - 1) : prijavljen ? void navigate({ to: "/app" }) : setKo(PRIPRAVA + 2)),
        }} />
      </main>
    </Ogrodje>
  );
}
