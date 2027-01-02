import type { KorakRutine } from "@/lib/content";

/** Del poteka rutine: priprava, vaja ali odmor pred naslednjo vajo. */
export type Del = { tip: "priprava" | "vaja" | "odmor"; i: number; od: number; s: number };
export const PRIPRAVA = 5;

export function potek(koraki: Pick<KorakRutine, "s" | "odmor">[]): Del[] {
  const deli: Del[] = [];
  let od = 0;
  const dodaj = (tip: Del["tip"], i: number, s: number) => { if (s > 0) { deli.push({ tip, i, od, s }); od += s; } };
  koraki.forEach((k, i) => {
    dodaj(i ? "odmor" : "priprava", i, i ? koraki[i - 1]!.odmor : PRIPRAVA);
    dodaj("vaja", i, k.s);
  });
  return deli;
}
/** Del, ki teče ob času t (v sekundah); po koncu rutine undefined. */
export const delOb = (deli: Del[], t: number) => deli.find((d) => t < d.od + d.s);
/** Začetek vaje, na katero skočimo z gumbom naprej ali nazaj. */
export const zacetekVaje = (deli: Del[], i: number) => deli.find((d) => d.tip === "vaja" && d.i === i)?.od;
