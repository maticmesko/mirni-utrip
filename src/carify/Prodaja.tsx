import { useEffect, useState } from "react";
import { PAKETA } from "@/lib/paketi";

const POVEZAVE = [["/knjiznica", "Knjižnica"], ["#dihanje", "Dihanje"], ["#paketi", "Paketi"], ["#pomoc", "Vprašanja"], ["/auth", "Prijava"]] as const;

/** Meni na telefonu. Na širših zaslonih so povezave v glavi. */
export function Meni() {
  const [odprt, setOdprt] = useState(false);
  useEffect(() => {
    if (!odprt) return;
    const f = (e: KeyboardEvent) => e.key === "Escape" && setOdprt(false);
    window.addEventListener("keydown", f);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", f);
      document.body.style.overflow = "";
    };
  }, [odprt]);
  return (
    <div className="cf-meni">
      <button type="button" aria-expanded={odprt} aria-controls="meni" onClick={() => setOdprt(!odprt)}>{odprt ? "Zapri" : "Meni"}</button>
      {odprt && (
        <nav id="meni" aria-label="Meni" className="vst">
          <button type="button" autoFocus onClick={() => setOdprt(false)}>Zapri</button>
          {POVEZAVE.map(([href, t]) => <a key={href} href={href} onClick={() => setOdprt(false)}>{t}</a>)}
          <a href="/onboarding" className="cf-glavni">Ustvari brezplačen račun</a>
        </nav>
      )}
    </div>
  );
}

export function Ekipa() {
  return (
    <section className="cf-odsek cf-ekipa" id="ekipa">
      <h2>Kdo stoji za Carifyjem.</h2>
      <dl>
        <div><dt>Jaša</dt><dd>Idejni vodja</dd></div>
        <div><dt>Marjeta</dt><dd>Ženski glas meditacij</dd></div>
        <div><dt>Matic</dt><dd>Moški glas meditacij</dd></div>
      </dl>
      <p>Marjeti in Maticu se pridružujejo še drugi slovenski glasovi.</p>
    </section>
  );
}

const PRIMERJAVA: [string, string | boolean, string | boolean][] = [
  ["Meditacije in zvoki", "Izbrani", "Vsi"],
  ["Dihalne vaje", "Dihanje 4-7-8", "Vse"],
  ["Osebni načrt", true, true],
  ["Dnevnik počutja", true, true],
  ["Joga in raztezanje", false, true],
  ["Pogovor s Caro, umetno inteligenco", false, true],
];
const celica = (x: string | boolean) => typeof x === "string" ? x : (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={x ? "#2F6B3C" : "#54645A"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={x ? "Da" : "Ne"}><path d={x ? "M5 12.5l4.500 4.500L19 7.500" : "M8 12h8"} /></svg>
);

export function PaketiStran({ placila }: { placila: boolean }) {
  const [letno, setLetno] = useState(true);
  const p = PAKETA[letno ? "letno" : "premium"];
  return (
    <section className="cf-odsek" id="paketi">
      <h2>Začni brezplačno. Premium izberi, ko ti ustreza.</h2>
      <p>{placila ? "Za brezplačni paket ne potrebuješ plačilne kartice." : "Brezplačni paket je na voljo zdaj. Premium pripravljamo."}</p>
      <div className="cf-paketa">
        <div>
          <h3>Brezplačno</h3>
          <p className="cf-cena">0 €</p>
          <p>Brez časovne omejitve.</p>
          <a href="/onboarding">Začni brezplačno</a>
        </div>
        <div className="cf-premium">
          <h3>Premium</h3>
          <div role="radiogroup" aria-label="Obdobje plačila" className="cf-obdobje">
            <button type="button" role="radio" aria-checked={letno} onClick={() => setLetno(true)}>Letno</button>
            <button type="button" role="radio" aria-checked={!letno} onClick={() => setLetno(false)}>Mesečno</button>
          </div>
          <p className="cf-cena">{p.cena}</p>
          <p>{letno ? "na leto, kar je 4,17 € na mesec. V enem letu prihraniš 33,89 €." : "na mesec. Odpoveš kadar koli."}</p>
          <a href={`/onboarding?paket=${letno ? "letno" : "premium"}`}>{placila ? "Izberi Premium" : "Obvesti me"}</a>
        </div>
      </div>
      <table className="cf-primerjava">
        <caption>Kaj dobiš v paketih</caption>
        <thead><tr><th scope="col">Vsebina</th><th scope="col">Brezplačno</th><th scope="col">Premium</th></tr></thead>
        <tbody>{PRIMERJAVA.map(([t, a, b]) => <tr key={t}><th scope="row">{t}</th><td>{celica(a)}</td><td>{celica(b)}</td></tr>)}</tbody>
      </table>
    </section>
  );
}
