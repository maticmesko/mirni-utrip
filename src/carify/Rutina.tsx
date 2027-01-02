import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { KorakRutine } from "@/lib/content";
import { PREDVAJAJ, PREMOR } from "./podatki";
import { delOb, potek, zacetekVaje } from "./potek";

/** Kratek mehek ton ob menjavi vaje. Brskalnik ga dovoli po prvem dotiku. */
function useTon() {
  const k = useRef<AudioContext | null>(null);
  useEffect(() => () => void k.current?.close().catch(() => undefined), []);
  const odkleni = useCallback(() => {
    try {
      k.current ??= new AudioContext();
      void k.current.resume();
    } catch {
      /* brez zvoka */
    }
  }, []);
  const ton = useCallback((hz: number) => {
    const c = k.current;
    if (!c || c.state !== "running") return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.value = hz;
    g.gain.setValueAtTime(0, c.currentTime);
    g.gain.linearRampToValueAtTime(0.16, c.currentTime + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.1);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + 1.2);
  }, []);
  return { odkleni, ton };
}

/** Rutina iz posameznih posnetkov: velik video, pod njim odštevalnik, ime vaje in kaj sledi. */
export function Rutina({ naslov, koraki, onZapri, onKonec }: { naslov: string; koraki: KorakRutine[]; onZapri: () => void; onKonec: () => void }) {
  const deli = useMemo(() => potek(koraki), [koraki]);
  const [t, setT] = useState(0);
  const [igra, setIgra] = useState(false);
  const cas = useRef(0);
  const konec = useRef(onKonec);
  konec.current = onKonec;
  const { odkleni, ton } = useTon();

  const del = delOb(deli, t) ?? deli[deli.length - 1]!;
  const vaja = koraki[del.i]!;
  const naslednja = koraki[del.i + 1];
  const ostalo = Math.max(0, Math.ceil(del.od + del.s - t));
  const vadi = del.tip === "vaja";
  const zacetek = t === 0 && !igra;

  useEffect(() => {
    if (!igra) return;
    let prej = performance.now();
    const id = window.setInterval(() => {
      const zdaj = performance.now();
      // Ko telefon ugasne zaslon, časovnik zastane. Rutina takrat počaka in ne preskoči vaj.
      cas.current += Math.min(1, (zdaj - prej) / 1000);
      prej = zdaj;
      if (delOb(deli, cas.current)) setT(cas.current);
      else {
        setIgra(false);
        konec.current();
      }
    }, 100);
    let straza: { release: () => Promise<void> } | undefined;
    let ustavljeno = false;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request("screen").then((w) => { if (ustavljeno) void w.release(); else straza = w; }).catch(() => undefined);
    return () => {
      ustavljeno = true;
      window.clearInterval(id);
      straza?.release().catch(() => undefined);
    };
  }, [igra, deli]);

  useEffect(() => {
    if (igra && vadi) ton(660);
    else if (igra && del.tip === "odmor") ton(440);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [del.tip, del.i]);

  const skoci = (i: number) => {
    const od = zacetekVaje(deli, i);
    if (od === undefined) return;
    cas.current = od;
    setT(od);
  };
  const preklopi = useCallback(() => {
    odkleni();
    setIgra((x) => !x);
  }, [odkleni]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key === "Escape") onZapri();
      if (e.key === " " && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); preklopi(); }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [onZapri, preklopi]);

  return (
    <div className="cf-rutina" role="dialog" aria-modal="true" aria-label={naslov}>
      <Posnetek url={vaja.url} igra={igra} zatemni={!vadi && !zacetek} />
      {naslednja && naslednja.url !== vaja.url && <video src={naslednja.url} preload="auto" muted playsInline hidden aria-hidden="true" />}
      <div className="cf-rvrh">
        <button type="button" onClick={onZapri}>Zapri</button>
        <span>{naslov}</span>
        <span>{del.i + 1} od {koraki.length}</span>
      </div>
      <div className="cf-rspodaj">
        <p className="cf-rcas" role="timer" aria-label={`Še ${ostalo} sekund`}>{zacetek ? vaja.s : ostalo}</p>
        <div aria-live="polite">
          <h1>{vaja.naslov}</h1>
          <p>{zacetek ? "Pripravi podlogo in pritisni predvajaj." : del.tip === "priprava" ? "Pripravi se." : del.tip === "odmor" ? "Odmor. To vajo začneš čez trenutek." : vaja.namig || (naslednja ? `Sledi: ${naslednja.naslov}` : "Zadnja vaja.")}</p>
        </div>
        <div className="cf-rcrte" aria-hidden="true">
          {koraki.map((k, i) => <i key={i}><b style={{ transform: `scaleX(${i < del.i ? 1 : i > del.i || !vadi ? 0 : Math.min(1, (t - del.od) / k.s)})` }} /></i>)}
        </div>
        <div className="cf-rgumbi">
          <button type="button" aria-label="Prejšnja vaja" disabled={del.i === 0} onClick={() => skoci(del.i - 1)}><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5.500h2.400v13H6zM19 5.500v13L9.600 12z" /></svg></button>
          <button type="button" className="cf-igraj" aria-label={igra ? "Premor" : "Predvajaj"} autoFocus onClick={preklopi}><svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={igra ? PREMOR : PREDVAJAJ} /></svg></button>
          <button type="button" aria-label="Naslednja vaja" disabled={!naslednja} onClick={() => skoci(del.i + 1)}><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15.600 5.500H18v13h-2.400zM5 5.500v13l9.400-6.500z" /></svg></button>
        </div>
      </div>
    </div>
  );
}

function Posnetek({ url, igra, zatemni }: { url: string; igra: boolean; zatemni: boolean }) {
  const v = useRef<HTMLVideoElement>(null);
  const [napaka, setNapaka] = useState(false);
  useEffect(() => setNapaka(false), [url]);
  useEffect(() => {
    if (igra) void v.current?.play().catch(() => undefined);
    else v.current?.pause();
  }, [igra, url]);
  return (
    <div className="cf-rvideo" data-zatemni={zatemni || undefined}>
      <video ref={v} key={url} src={url} muted loop playsInline preload="auto" onError={() => setNapaka(true)} />
      {napaka && <p>Posnetka ni bilo mogoče naložiti. Preveri povezavo in rutino odpri znova.</p>}
    </div>
  );
}
