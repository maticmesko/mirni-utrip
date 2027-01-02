import { useEffect, useRef, useState } from "react";
import type { SlogDihanja } from "./DihanjeLik";
import { useMedij } from "./Ogrodje";

/** Vzorec: vdih, zadrževanje, izdih, premor (v sekundah). */
export type Vzorec = [number, number, number, number];
export const V478: Vzorec = [4, 7, 8, 0];
export const navodilo = (s: SlogDihanja) => ({
  trikotnik: "Ko se trikotnik razpre, vdihni.", kvadrat: "Sledi piki. Vsaka stranica je en korak.", obris: "Sledi piki okoli trikotnika.",
  krog: "Ko krog raste, vdihni.", gugalnica: "Ko se kroglica odkotali v desno, vdihni.", preliv: "Ko svetloba raste, vdihni.",
})[s];

// g: odprti razmiki med plastmi, d: zamiki odpiranja po plasteh v sekundah
const ODPRTO: { g: number[]; d?: number[] }[] = [
  { g: [21, 21, 21] },
  { g: [40, 12, 9], d: [0, 0.5, 0.3, 0.1] },
  { g: [9, 12, 38], d: [0.9, 0.7, 0.5, 0] },
  { g: [10, 40, 11], d: [0.6, 0.6, 0, 0] },
  { g: [11, 20, 31], d: [1, 0.7, 0.35, 0] },
  { g: [32, 20, 11] },
  { g: [30, 7, 30], d: [0, 0.4, 0.4, 0] },
  { g: [7, 30, 28], d: [0.8, 0.8, 0.3, 0] },
];
const ZAPRTO = [[9.5, 10, 9.5], [4.5, 4.5, 4.5], [5, 8, 13], [13, 8, 5], [5, 13, 5]];
const KR = "cubic-bezier(.42,0,.38,1)";

/** Plasti se povečujejo iz istega vrha, zato stranice trikotnika ostanejo poravnane. */
function plasti(g: number[], visina: number) {
  const c = (36 + g[0]!) / 45.5;
  const e = (c * 60.5 + g[1]!) / 70.5;
  const f = (e * 85.5 + g[2]!) / 95;
  const k = visina / (120 * f);
  return [k, c * k, e * k, f * k];
}
const mes = (a: number[], b: number[], t: number) => a.map((x, i) => x + (b[i]! - x) * t);

type Nastavitve = {
  vzorec: Vzorec;
  krogi: number;
  naslov: string;
  opis: string;
  mirno: string;
  onKonec?: () => void;
};

export function useDihanje({ vzorec, krogi, naslov, opis, mirno, onKonec }: Nastavitve) {
  const [on, setOn] = useState(false);
  const [b, setB] = useState(0);
  const [m, setM] = useState(0);
  const [sd, setSd] = useState(5.2);
  const krog = vzorec.reduce((x, y) => x + y, 0);
  const konec = useRef(onKonec);
  konec.current = onKonec;

  useEffect(() => {
    if (!on) {
      const id = window.setInterval(() => setM((x) => x + 1), 5000);
      return () => window.clearInterval(id);
    }
    const zacetek = Date.now();
    const id = window.setInterval(() => {
      const t = Math.floor((Date.now() - zacetek) / 1000);
      if (t >= krog * krogi) {
        setOn(false);
        setB(0);
        konec.current?.();
      } else setB(t);
    }, 200);
    // Zaslon naj med vajo ne ugasne.
    let straza: { release: () => Promise<void> } | undefined;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request("screen").then((w) => (straza = w)).catch(() => undefined);
    return () => {
      window.clearInterval(id);
      straza?.release().catch(() => undefined);
    };
  }, [on, krog, krogi]);

  const miren = useMedij("(prefers-reduced-motion: reduce)");
  const c = b % krog;
  const meje = [vzorec[0], vzorec[0] + vzorec[1], vzorec[0] + vzorec[1] + vzorec[2], krog];
  const faza = meje.findIndex((x) => c < x);
  const cikel = on ? Math.floor(b / krog) : Math.floor(m / 2);
  const nak = (n: number) => {
    const x = Math.sin(n * 127.1 + sd * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  // Zaporedje je naključno, isti gib pa nikoli ne pride dvakrat zapored.
  const izberi = (n: number, od: number) => {
    let x = Math.floor(nak(od) * n);
    for (let i = 1; i <= cikel % 64; i++) x = (x + 1 + Math.floor(nak(i + od) * (n - 1))) % n;
    return x;
  };
  const tres = (g: number[], k: number) => g.map((x, i) => x * (0.88 + 0.24 * nak(cikel * 3 + i + k)));
  const G = ODPRTO[izberi(ODPRTO.length, 0)]!;
  const go = tres(G.g, 400);
  const sr = (go[0]! + go[1]! + go[2]!) / 3;
  const drzi = on && faza === 1;
  const odprt = miren ? false : on ? faza < 2 : m % 2 === 1;
  const T = on ? vzorec[faza]! : 4.6;
  const zap = plasti(tres(ZAPRTO[izberi(ZAPRTO.length, 200)]!, 500), 99 + 5 * nak(cikel + 70));
  const odp = plasti(drzi ? mes(go, [sr, sr, sr], 0.28) : go, (drzi ? 137 : 131) + 5 * nak(cikel + 40));
  const S = miren ? plasti([12, 12, 12], 116) : odprt ? (on ? odp : mes(zap, odp, 0.62)) : zap;

  const slog: Record<string, string> = {};
  S.forEach((x, i) => {
    const z = on && (faza === 1 || faza === 3) ? 0 : odprt ? (G.d?.[i] ?? 0) : i * 0.22 * (cikel % 2);
    slog["z" + i] = `scale(${x.toFixed(4)})`;
    slog["zt" + i] = `transform ${(T - z).toFixed(2)}s ${KR} ${z.toFixed(2)}s`;
  });
  // Del poti (od 0 do 1), ki ga črta prepotuje v posamezni fazi; faze brez trajanja poti ne dobijo.
  const delov = vzorec.filter((x) => x > 0).length;
  const delezi = vzorec.map((_, i): [number, number] => {
    const prej = vzorec.slice(0, i).filter((x) => x > 0).length;
    return [prej / delov, (prej + (vzorec[i]! > 0 ? 1 : 0)) / delov];
  });
  return {
    lik: { on, faza: on ? faza : 0, cikel, T, odprt: miren ? false : odprt, miren, delezi },
    on,
    word: on ? ["Vdihni", "Zadrži", "Izdihni", "Zadrži"][faza]! : naslov,
    count: on ? String(meje[faza]! - c) : opis,
    round: on && krogi > 1 ? `Krog ${Math.floor(b / krog) + 1} od ${krogi}` : mirno,
    dur: T + "s",
    kr: KR,
    btn: on ? "Ustavi" : "Začni dihati",
    dihaj: () => {
      setOn((x) => !x);
      setB(0);
      setM(0);
      setSd(Math.random() * 9);
    },
    ustavi: () => {
      setOn(false);
      setB(0);
    },
    zg: miren ? 0.6 : odprt ? 1 : 0.45,
    zs: `scale(${(0.3 + S[3]! * 0.62).toFixed(4)})`,
    zd: `translateY(${(60 - 60 * S[3]!).toFixed(2)}px)`,
    ...slog,
  };
}
