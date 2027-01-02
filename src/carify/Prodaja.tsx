import { useState } from "react";
import { PAKETA, type Paket } from "@/lib/paketi";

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

export function PaketiStran({ placila, onIzberi }: { placila: boolean; onIzberi: (p: Paket) => void }) {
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
          <button type="button" className="cf-izberi" onClick={() => onIzberi(letno ? "letno" : "premium")}>{placila ? "Izberi Premium" : "Obvesti me"}</button>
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
