import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { javniKatalog } from "@/lib/katalog.functions";
import { Ogrodje } from "./Ogrodje";
import { Nacrt, Uvod } from "./pogledi/Zasloni";
import { Logo } from "./Logo";
import { ANKETA, CRTA, jePripravljena, KLJUCI, napakaPrijave, opisVrstice, pil, POTREBE, povzetek, PRAZNI, preberi, slicica, trije, zapisi, type Odgovori, type Vsebina } from "./podatki";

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

/** Štiri vprašanja, osebni načrt in račun. Prijavljen uporabnik po načrtu nadaljuje v aplikacijo. */
export function Anketa() {
  const navigate = useNavigate();
  const [ko, setKo] = useState(0);
  const [o, setO] = useState<Odgovori>(() => preberi().odgovori ?? PRAZNI);
  const [prijavljen, setPrijavljen] = useState(false);
  const katalog = useServerFn(javniKatalog);
  useEffect(() => void supabase.auth.getSession().then(({ data }) => setPrijavljen(!!data.session)), []);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("paket");
    if (p === "premium" || p === "letno") zapisi({ paket: p });
  }, []);
  const vsebine = useQuery({ queryKey: ["cf-nacrt"], queryFn: async (): Promise<Vsebina[]> => katalog() });
  const naprej = async () => {
    zapisi({ odgovori: o });
    if (!prijavljen) return setKo(5);
    void navigate({ to: "/app" });
  };
  if (ko === 5) return <Registracija onNazaj={() => setKo(4)} />;
  if (ko === 4) {
    const nac = trije((vsebine.data ?? []).filter(jePripravljena), o, (i) => !i.is_premium).map((i, j) => ({
      kljuc: i.id, k: ["Prva vaja", "Druga vaja", "Tretja vaja"][j], t: i.title, m: opisVrstice(i), img: slicica(i), zn: !slicica(i), bt: j ? CRTA : "0", go: () => void naprej(),
    }));
    return (
      <Ogrodje prizor="vecer" lega={[38, 0.8, 1, 0.1]}>
        <main className="vst cf-zaslon"><Nacrt v={{ naP: povzetek(o), nac, zacni: () => void naprej(), go: { uvod: () => setKo(0) } }} /></main>
      </Ogrodje>
    );
  }
  const A = ANKETA[ko]!;
  const k = KLJUCI[ko]!;
  return (
    <Ogrodje prizor="vecer" lega={[39, 0.72, 1, 0.06]}>
      <main className="vst cf-zaslon" key={ko}>
        <Uvod v={{
          aV: A[0], aP: A[1], aG: ko === 3 ? "Pripravi moj načrt" : "Naprej", aN: ko ? "Nazaj" : prijavljen ? "Zapri" : "Preskoči", koT: `Vprašanje ${ko + 1} od 4`,
          ank: A[2].map((t, i) => ({ t, go: () => setO({ ...o, [k]: i }), ...pil(o[k] === i) })),
          pike: [0, 1, 2, 3].map((i) => ({ w: i === ko ? "24px" : "8px", o: i <= ko ? 1 : 0.4 })),
          aNaprej: () => setKo(ko + 1), aNazaj: () => (ko ? setKo(ko - 1) : prijavljen ? void navigate({ to: "/app" }) : setKo(5)),
        }} />
      </main>
    </Ogrodje>
  );
}
