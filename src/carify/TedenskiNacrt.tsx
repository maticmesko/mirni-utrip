import { useEffect, useRef, useState } from "react";
import type { Odgovori } from "@/lib/anketa";
import { opisVrstice, slicica, type Vsebina } from "./podatki";
import { datum, type DanPogleda } from "./nacrt";

const PLASTI = ["M0 0 18 36H-18Z", "M-22.75 45.5H22.75L30.25 60.5H-30.25Z", "M-35.25 70.5H35.25L42.75 85.5H-42.75Z", "M-47.5 95H47.5L60 120H-60Z"];
const KORAK = 1500;

/** Kratka priprava pred načrtom: znak se sestavlja po plasteh, konča pa se šele, ko je katalog res naložen. */
export function Priprava({ o, stevilo, pripravljeno, napaka, onPonovi, onKonec }: { o: Odgovori; stevilo: number; pripravljeno: boolean; napaka: boolean; onPonovi: () => void; onKonec: () => void }) {
  const [k, setK] = useState(0);
  const konec = useRef(onKonec);
  konec.current = onKonec;
  const caka = k >= 1 && !pripravljeno;
  useEffect(() => {
    if (caka) return;
    const t = window.setTimeout(() => (k < 4 ? setK(k + 1) : konec.current()), k < 4 ? KORAK : 1100);
    return () => window.clearTimeout(t);
  }, [k, caka]);
  const koraki = ["Beremo tvoje odgovore", stevilo > 2 ? `Izbiramo med ${stevilo} vajami` : "Izbiramo vaje", `Upoštevamo tvojih ${["5 minut", "10 minut", "20 minut"][o.dl]} na dan`, "Razporejamo vaje po dnevih"];
  if (napaka) return (
    <div className="cf-priprava"><h1>Načrta ni bilo mogoče pripraviti.</h1><p>Preveri povezavo in poskusi znova.</p><button type="button" className="cf-gumb" onClick={onPonovi}>Poskusi znova</button></div>
  );
  return (
    <div className="cf-priprava">
      <h1 aria-live="polite">{k < 4 ? "Pripravljamo tvoj načrt." : "Tvoj načrt je pripravljen."}</h1>
      <svg viewBox="-75 -12 150 144" aria-hidden="true" className={k < 4 ? "dela" : ""}>
        {PLASTI.map((d, i) => <path key={d} d={d} className={k > i ? "je" : k === i ? "nastaja" : ""} />)}
      </svg>
      <ol>{koraki.map((t, i) => <li key={t} className={k > i ? "je" : k === i ? "zdaj" : ""}>{t}</li>)}</ol>
    </div>
  );
}

const oznaka = (d: Date) => {
  const jutri = new Date();
  jutri.setDate(jutri.getDate() + 1);
  const ime = datum(d) === datum() ? "Danes" : datum(d) === datum(jutri) ? "Jutri" : d.toLocaleDateString("sl-SI", { weekday: "long" });
  return ime.charAt(0).toUpperCase() + ime.slice(1);
};

export function TedenskiNacrt({ naslov, opis, dnevi, zaklenjena, onVaja, gumb, onSpremeni, onNazaj }: {
  naslov: string; opis: string; dnevi: DanPogleda[]; zaklenjena: (i: Vsebina) => boolean; onVaja: (i: Vsebina) => void;
  gumb?: { t: string; go: () => void }; onSpremeni: () => void; onNazaj?: () => void;
}) {
  return (
    <div className="cf-racun cf-nacrt">
      {onNazaj && <button type="button" className="cf-nazaj" onClick={onNazaj}>Nazaj</button>}
      <h1>{naslov}</h1>
      <p>{opis}</p>
      <div className="sc">
        {dnevi.map((d) => (
          <section key={d.d} aria-label={oznaka(d.datum)}>
            <h2>{oznaka(d.datum)}</h2>
            {d.vaje.map(({ i, opravljena }, j) => {
              const img = slicica(i);
              const lock = zaklenjena(i);
              return (
                <button key={`${i.id}${j}`} type="button" onClick={() => onVaja(i)}>
                  <span className="cf-nslika">{img ? <img src={img} alt="" /> : <svg viewBox="-62 -6 124 132" aria-hidden="true">{PLASTI.map((x) => <path key={x} d={x} fill="#FFF" />)}</svg>}</span>
                  <span className="cf-nime">{i.title}<small>{opisVrstice(i)}</small></span>
                  <small>{opravljena ? "Opravljeno" : lock ? "Premium" : ""}</small>
                </button>
              );
            })}
          </section>
        ))}
      </div>
      {gumb && <button type="button" className="cf-gumb" onClick={gumb.go}>{gumb.t}</button>}
      <button type="button" className="cf-tiho" onClick={onSpremeni}>Spremeni odgovore</button>
    </div>
  );
}
