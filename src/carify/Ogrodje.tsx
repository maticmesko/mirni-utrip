import { useEffect, useState, type ReactNode } from "react";
import { OzadjeSiroko, OzadjeTelefon } from "./pogledi/Ozadje";

export type Prizor = "zora" | "vecer" | "noc" | "gozd" | "gora";

export function useSirina(px: number) {
  const [x, setX] = useState(() => typeof window !== "undefined" && window.innerWidth >= px);
  useEffect(() => {
    const m = window.matchMedia(`(min-width: ${px}px)`);
    const f = () => setX(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, [px]);
  return x;
}

/** Živo ozadje čez cel zaslon in stolpec z vsebino na sredini. */
export function Ogrodje({ prizor, lega, children, siroko }: { prizor: Prizor; lega: [number, number, number, number]; children: ReactNode; siroko?: ReactNode }) {
  const velik = useSirina(700);
  const [sy, ss, so, dim] = lega;
  const v = {
    bG: prizor === "gozd", bS: prizor === "gora", bZ: prizor === "zora", bV: prizor === "vecer", bN: prizor === "noc",
    sy, ss, so, dim: velik ? Math.max(dim, 0.12) : dim,
  };
  return (
    <div className="cf-app">
      {velik ? <OzadjeSiroko v={v} /> : <OzadjeTelefon v={v} />}
      {siroko}
      {!siroko && <div className="cf-stolpec">{children}</div>}
    </div>
  );
}
