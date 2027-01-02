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
