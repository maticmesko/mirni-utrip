import { useSyncExternalStore, type ReactNode } from "react";
import { OzadjeSiroko, OzadjeTelefon } from "./pogledi/Ozadje";

export type Prizor = "zora" | "vecer" | "noc" | "gozd" | "gora";

/** Pri izrisu na strežniku je odgovor vedno »ne«, v brskalniku pa se takoj uskladi brez opozorila in utripa. */
export function useMedij(pogoj: string) {
  return useSyncExternalStore(
    (f) => {
      const m = window.matchMedia(pogoj);
      m.addEventListener("change", f);
      return () => m.removeEventListener("change", f);
    },
    () => window.matchMedia(pogoj).matches,
    () => false,
  );
}
export const useSirina = (px: number) => useMedij(`(min-width: ${px}px)`);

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
