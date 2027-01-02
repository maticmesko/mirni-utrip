import type { CSSProperties } from "react";

/** Videz dihalne vaje. Vse je narisano v aplikaciji, zato je ostro na vsakem zaslonu in natančno v ritmu. */
export type SlogDihanja = "trikotnik" | "kvadrat" | "obris" | "krog" | "gugalnica" | "preliv";
export const SLOGI: SlogDihanja[] = ["trikotnik", "kvadrat", "obris", "krog", "gugalnica", "preliv"];
export const slogDihanja = (x: string | null | undefined): SlogDihanja => SLOGI.find((s) => s === x) ?? "trikotnik";

type Stanje = { on: boolean; faza: number; cikel: number; T: number; odprt: boolean; miren: boolean; delezi: [number, number][] };
const ZNAK = ["M0 0 18 36H-18Z", "M-22.750 45.500H22.750L30.250 60.500H-30.250Z", "M-35.250 70.500H35.250L42.750 85.500H-42.750Z", "M-47.500 95H47.500L60 120H-60Z"];
const KR = "cubic-bezier(.42,0,.38,1)";

function Znak({ barva = "#FFF", merilo = 1 }: { barva?: string; merilo?: number }) {
  return <g transform={`translate(0 ${60 - 60 * merilo}) scale(${merilo})`}>{ZNAK.map((d) => <path key={d} d={d} fill={barva} style={{ transition: "fill .8s" }} />)}</g>;
}

/** Črta, ki v vsaki fazi diha prepotuje svoj del poti; pika kaže, kje si. */
function Pot({ d, s }: { d: string; s: Stanje }) {
  const [od, do_] = s.on ? s.delezi[s.faza]! : [0, 0];
  const gib = (ime: string): CSSProperties => ({ animation: s.on ? `${ime} ${s.T}s linear both` : "none", "--od": od, "--do": do_ } as CSSProperties);
  return (
    <g fill="none" stroke="#FFF" strokeLinejoin="round" strokeLinecap="round">
      <path d={d} strokeWidth="1.200" opacity=".28" />
      {s.on && <g key={`${s.cikel}-${s.faza}`}>
        <path d={d} pathLength={1} strokeWidth="1.800" strokeDasharray="1 2" style={gib("cf-crta")} />
        <path d={d} pathLength={1} strokeWidth="8" strokeDasharray="0.0001 2" style={gib("cf-pika")} />
      </g>}
    </g>
  );
}

export function DihanjeLik({ slog, s }: { slog: SlogDihanja; s: Stanje }) {
  const giba = (x: CSSProperties): CSSProperties => ({ ...x, transition: s.miren ? "none" : `transform ${s.T}s ${KR}` });
  const a = s.odprt ? 1 : 0;
  return (
    <svg width="268" height="268" viewBox="-75 -15 150 150" role="img" aria-label="Znak Carify, ki diha s teboj" style={{ display: "block", overflow: "visible", margin: "0 auto" }}>
      {slog === "kvadrat" && <><Pot d="M-86 142V-26H86V142Z" s={s} /><g className="mv" style={giba({ transform: `translateY(${a ? -6 : 8}px) scale(${a ? 1.02 : 0.84})`, transformOrigin: "0 72px" })}><Znak merilo={0.9} /></g></>}
      {slog === "obris" && <><Pot d="M0 -34 96 140H-96Z" s={s} /><g className="mv" style={giba({ transform: `scale(${a ? 0.98 : 0.74})`, transformOrigin: "0 84px" })}><Znak merilo={0.86} /></g></>}
      {slog === "krog" && <>
        {[0, 1, 2].map((i) => <circle key={i} className="mv" cx="0" cy="68" r="58" fill={i ? "none" : "rgba(255,255,255,.14)"} stroke="#FFF" strokeWidth={1.4 - i * 0.4} opacity={1 - i * 0.34} style={giba({ transform: `scale(${a ? 1.42 + i * 0.13 : 0.86 + i * 0.02})`, transformOrigin: "0 68px" })} />)}
        <Znak merilo={0.44} />
      </>}
      {slog === "gugalnica" && <>
        <Znak merilo={0.84} />
        <g className="mv" style={giba({ transform: `rotate(${a ? 13 : -13}deg)`, transformOrigin: "0 8px" })}>
          <path d="M-84 8H84" stroke="#FFF" strokeWidth="1.600" strokeLinecap="round" />
          <path d="M-84 7-73-15-62 7ZM62 7 73-15 84 7Z" fill="#FFF" />
          <circle className="mv" cx="0" cy="1.500" r="5.500" fill="#FFE3B8" style={giba({ transform: `translateX(${a ? 52 : -52}px)` })} />
        </g>
      </>}
      {slog === "preliv" && <>
        <circle className="mv" cx="0" cy="66" r="100" fill="#FFF" style={giba({ transform: `scale(${a ? 1 : 0.02})`, transformOrigin: "0 66px" })} />
        <Znak merilo={0.84} />
        <clipPath id="cf-preliv"><circle className="mv" cx="0" cy="66" r="100" style={giba({ transform: `scale(${a ? 1 : 0.02})`, transformOrigin: "0 66px" })} /></clipPath>
        <g clipPath="url(#cf-preliv)"><Znak merilo={0.84} barva="#438450" /></g>
      </>}
    </svg>
  );
}
