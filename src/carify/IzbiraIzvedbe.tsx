import { useState } from "react";
import { DOLZINE, GLASOVI, najblizja, type Izvedba } from "@/lib/content";
import { Okno } from "./Okna";
import { TRAJANJA_ZVOKA, zapomniIzvedbo, zapomniMinute, zeljenaIzvedba, zeljeneMinute, type Vsebina } from "./podatki";

const minute = (s: number) => `${Math.max(1, Math.round(s / 60))} min`;

/** Pred začetkom meditacije izbereš glas in dolžino. Zadnja izbira je naslednjič že označena. */
export function IzbiraIzvedbe({ i, onIzbira, onZapri }: { i: Vsebina; onIzbira: (x: Izvedba) => void; onZapri: () => void }) {
  const izvedbe = i.izvedbe ?? [];
  const [zelja, setZelja] = useState(zeljenaIzvedba);
  const izbrana = najblizja(izvedbe, zelja.glas, zelja.dolzina);
  if (!izbrana) return null;
  const glasovi = GLASOVI.filter(([g]) => izvedbe.some((x) => x.glas === g));
  const dolzine = DOLZINE.flatMap((d) => izvedbe.find((x) => x.glas === izbrana.glas && x.dolzina === d) ?? []);
  return (
    <Okno naslov={i.title} onZapri={onZapri}>
      {i.description && <p>{i.description}</p>}
      {glasovi.length > 1 && (
        <fieldset className="cf-izb"><legend>Glas</legend>
          {glasovi.map(([g, ime]) => <button key={g} type="button" aria-pressed={izbrana.glas === g} onClick={() => setZelja({ ...zelja, glas: g })}>{ime}</button>)}
        </fieldset>
      )}
      {dolzine.length > 1 && (
        <fieldset className="cf-izb"><legend>Dolžina</legend>
          {dolzine.map((x) => <button key={x.id} type="button" aria-pressed={izbrana.id === x.id} onClick={() => setZelja({ ...zelja, dolzina: x.dolzina })}>{minute(x.s)}</button>)}
        </fieldset>
      )}
      <button type="button" className="cf-gumb" autoFocus onClick={() => { zapomniIzvedbo({ glas: izbrana.glas, dolzina: izbrana.dolzina }); onIzbira(izbrana); }}>Začni</button>
      <button type="button" className="cf-tiho" onClick={onZapri}>Zapri</button>
    </Okno>
  );
}

/** Zvok nima glasu: izbereš le, kako dolgo naj igra. */
export function IzbiraTrajanja({ i, onIzbira, onZapri }: { i: Vsebina; onIzbira: (minute: number) => void; onZapri: () => void }) {
  const [m, setM] = useState(zeljeneMinute);
  return (
    <Okno naslov={i.title} onZapri={onZapri}>
      {i.description && <p>{i.description}</p>}
      <fieldset className="cf-izb"><legend>Kako dolgo naj igra?</legend>
        {TRAJANJA_ZVOKA.map((x) => <button key={x} type="button" aria-pressed={m === x} onClick={() => setM(x)}>{x ? `${x} min` : "Ves čas"}</button>)}
      </fieldset>
      <button type="button" className="cf-gumb" autoFocus onClick={() => { zapomniMinute(m); onIzbira(m); }}>Začni</button>
      <button type="button" className="cf-tiho" onClick={onZapri}>Zapri</button>
    </Okno>
  );
}
