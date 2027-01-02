import { DOLZINE, GLASOVI, type Dolzina, type Glas } from "@/lib/content";

/** V bazi so vedno kratka imena; oznake za prikaz doda categoryLabel. */
export const KATEGORIJE = ["meditacije", "dihalne-vaje", "spanje", "zvoki", "joga", "raztezanje", "afirmacije"];
export const jeVideo = (f: { type: string; name: string }) => f.type.startsWith("video") || /\.(mp4|mov|webm|m4v)$/i.test(f.name);
export const mapaZa = (f: { type: string; name: string }) => (jeVideo(f) ? "video" : "audio");

/** Zamenjava posnetka ohrani vrsto vsebine; popravi jo le, če se zvok zamenja z videom ali obratno. */
export function vrstaPosnetka(video: boolean, kategorija: string, prej?: string | null) {
  if (video) return "video";
  if (prej && prej !== "video") return prej === "breathing" || prej === "text" ? "audio" : prej;
  return kategorija === "zvoki" ? "sound" : "audio";
}

export type Koda = { vrsta: "izvedba"; koda: string; glas: Glas; dolzina: Dolzina } | { vrsta: "vaja"; koda: string } | { vrsta: "vsebina"; koda: string };
/** Pripravljene datoteke imajo ime s kodo, zato same najdejo svoje mesto: med-001_marjeta_kratka, joga-05, zvok-014. */
export function preberiKodo(ime: string): Koda | null {
  const [koda, glas, dolzina] = ime.replace(/\.[^.]+$/, "").toLowerCase().split("_");
  if (!koda || !/^[a-z]+-\d{2,3}$/.test(koda)) return null;
  const g = GLASOVI.find(([x]) => x === glas)?.[0];
  const d = DOLZINE.find((x) => x === dolzina);
  if (g && d) return { vrsta: "izvedba", koda, glas: g, dolzina: d };
  if (glas) return null;
  return { vrsta: /^(joga|razteg)-/.test(koda) ? "vaja" : "vsebina", koda };
}
