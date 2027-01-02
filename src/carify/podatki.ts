import { isSound, jeDihanje, jeOdprta, jeRutina, jeZapis, normalizeCategory, type ContentItem, type Dolzina, type Glas } from "@/lib/content";
import { supabase } from "@/integrations/supabase/client";

/** Tabele in stolpci, dodani z migracijo za novo različico. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const baza = supabase as any;

export const KREM = "#FFE3B8";
export const TINTA = "#14261C";
export const CRTA = "1px solid rgba(255,255,255,.16)";
export const PREDVAJAJ = "M8.600 5.400 19 12 8.600 18.600Z";
export const PREMOR = "M7 5.500h3.600v13H7zM13.400 5.500H17v13h-3.600z";

export type Cas = "zora" | "dan" | "vecer" | "noc";
export type Vsebina = ContentItem & {
  subtitle?: string | null;
  needs?: number[] | null;
  day_parts?: string[] | null;
  image_key?: string | null;
  breath_pattern?: number[] | null;
  breath_style?: string | null;
  zaklenjena_vaja?: boolean;
  difficulty?: string | null;
};
export type Odgovori = { n: number; kd: number; dl: number; iz: number };
export const PRAZNI: Odgovori = { n: 0, kd: 0, dl: 0, iz: 0 };

export const POTREBE = ["Manj stresa", "Boljši spanec", "Manj tesnobe", "Več energije", "Več zbranosti", "Čas zase"];
export const ANKETA: [string, string, string[]][] = [
  ["Kaj bi ti danes najbolj pomagalo?", "Izberi eno možnost. Pozneje jo lahko spremeniš.", POTREBE],
  ["Kdaj si najlažje vzameš čas?", "Takrat ti bo Carify predlagal vajo.", ["Zjutraj", "Čez dan", "Zvečer", "Ponoči, ko ne morem spati"]],
  ["Koliko časa imaš na dan?", "Tudi pet minut na dan je dober začetek.", ["5 minut", "10 minut", "20 minut ali več"]],
  ["Koliko izkušenj imaš z meditacijo?", "Ni pomembno, koliko izkušenj imaš.", ["Šele začenjam", "Nekaj izkušenj že imam", "Meditiram redno"]],
];
export const KLJUCI: (keyof Odgovori)[] = ["n", "kd", "dl", "iz"];
export const KVADRANTI: [string, string][] = [["Vihar", "#E58A68"], ["Sonce", "#F3BE6C"], ["Megla", "#7BA3AB"], ["Gladina", "#82AE85"]];
export const SKUPINE: [string, string[]][] = [
  ["Vse", []],
  ["Meditacije", ["meditacije", "afirmacije"]],
  ["Dihanje", ["dihalne-vaje"]],
  ["Spanje", ["spanje"]],
  ["Zvoki", ["zvoki"]],
  ["Gibanje", ["joga", "raztezanje"]],
];

const PODNASLOV: Record<string, string> = {
  meditacije: "Vodena meditacija", "dihalne-vaje": "Dihalna vaja", spanje: "Vodena sprostitev", zvoki: "Zvok",
  joga: "Gibanje", raztezanje: "Gibanje", afirmacije: "Vodena vaja", programi: "Program",
};
const SLIKA: Record<string, string> = { meditacije: "gozd", spanje: "noc", zvoki: "morje", joga: "travnik", raztezanje: "gore", afirmacije: "zora", programi: "travnik" };
const PRIVZETE: Record<string, number[]> = { meditacije: [0, 2], "dihalne-vaje": [2, 0], spanje: [1], zvoki: [1, 5], joga: [3], raztezanje: [0, 3], afirmacije: [5], programi: [0] };
const PRIVZETI_DEL: Record<string, string[]> = { spanje: ["vecer", "noc"], zvoki: ["noc"], joga: ["zora"], afirmacije: ["zora"] };

export { jeDihanje, jeRutina, jeZapis };
export const jePripravljena = jeOdprta;
export const potrebe = (i: Vsebina) => (i.needs?.length ? i.needs : (PRIVZETE[normalizeCategory(i.category)] ?? [0]));
export const podnaslov = (i: Vsebina) => i.subtitle || PODNASLOV[normalizeCategory(i.category)] || i.category;
/** Trajanje; pri več dolžinah od najkrajše do najdaljše. */
export function trajanjeBesedilo(i: Vsebina) {
  const m = (i.izvedbe ?? []).map((x) => Math.max(1, Math.round(x.s / 60)));
  const [a, b] = m.length ? [Math.min(...m), Math.max(...m)] : [i.duration_minutes, i.duration_minutes];
  return a === b ? `${a} min` : `${a}–${b} min`;
}
export const opisVrstice = (i: Vsebina) => isSound(i) ? (jePripravljena(i) ? podnaslov(i) : `${podnaslov(i)}, kmalu`) : `${podnaslov(i)}, ${jePripravljena(i) ? trajanjeBesedilo(i) : "kmalu"}`;
export const slicica = (i: Vsebina, thumbs: Record<string, string> = {}) =>
  thumbs[i.id] ?? (jeDihanje(i) ? "" : `/carify/i_${i.image_key || SLIKA[normalizeCategory(i.category)] || "gozd"}.webp`);

const MEJA = [5, 10, Infinity];
/** Točke za priporočilo: potreba, del dneva, razpoložljiv čas, izkušnje in dostop. Nepripravljene so vedno zadaj. */
function tocke(i: Vsebina, potreba: number, cas: Cas, o: Odgovori, odprta: boolean) {
  const p = potrebe(i);
  const slug = normalizeCategory(i.category);
  const d = i.day_parts?.length ? i.day_parts : (PRIVZETI_DEL[slug] ?? ["dan", "vecer"]);
  let t = p[0] === potreba ? 100 : p.includes(potreba) ? 85 : 0;
  // Neprimeren del dneva in predolga vaja odtehtata natančnejše ujemanje s ciljem.
  t += d.includes(cas) ? (d.length === 1 ? 30 : 20) : -60;
  if (i.duration_minutes > MEJA[o.dl]!) t -= 70;
  if (d.includes(CASI[o.kd]!)) t += 8;
  const zacetna = !i.difficulty || /^za[cč]et/i.test(i.difficulty);
  if (o.iz === 0) t += zacetna ? 10 : -25;
  if (o.iz === 2 && !zacetna) t += 12;
  if (slug === "zvoki" && cas !== "noc") t -= 25;
  if (!odprta) t -= 22;
  if (!jePripravljena(i)) t -= 1000;
  return t;
}
export const CASI: Cas[] = ["zora", "dan", "vecer", "noc"];
export function razvrsti(v: Vsebina[], potreba: number, cas: Cas, o: Odgovori, odprta: (i: Vsebina) => boolean) {
  return v
    .map((i) => ({ i, t: tocke(i, potreba, cas, o, odprta(i)) }))
    .sort((a, b) => b.t - a.t || a.i.title.localeCompare(b.i.title, "sl"))
    .map((x) => x.i);
}
/** Osebni načrt: tri vaje za izbrani čas in razpoložljive minute. */
export const trije = (v: Vsebina[], o: Odgovori, odprta: (i: Vsebina) => boolean) => razvrsti(v, o.n, CASI[o.kd]!, o, odprta).slice(0, 3);
export const povzetek = (o: Odgovori) =>
  `Tvoj cilj: ${POTREBE[o.n]!.toLowerCase()}. Najraje vadiš ${["zjutraj", "čez dan", "zvečer", "ponoči"][o.kd]}, na voljo pa imaš ${["pet minut", "deset minut", "vsaj dvajset minut"][o.dl]}.`;
export const dniZVajo = (n: number) => (n === 0 ? "Ta teden še ni opravljene vaje." : `Ta teden: ${n} ${["dan", "dneva", "dnevi", "dnevi"][n - 1] ?? "dni"} z vajo.`);

export function delDneva(h = new Date().getHours()): Cas {
  return h < 5 || h >= 22 ? "noc" : h < 11 ? "zora" : h < 17 ? "dan" : "vecer";
}
export const veliko = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const min = (n: number) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, "0")}`;
export const pil = (on: boolean) => ({
  on, r: on ? KREM : "rgba(255,255,255,.2)", b: on ? KREM : "rgba(14,32,23,.5)", f: on ? TINTA : "#FFFFFF",
});
/** Štirikotnik čustva: energija zgoraj, prijetnost desno, nadzor spodaj, podpora levo (vse od 0 do 1). */
export function lik(x: number, y: number, a: number, b: number, r: number) {
  const q = (n: number) => (0.2 + 0.8 * n) * r;
  return `0,${-q(y)} ${q(x)},0 0,${q(a)} ${-q(b)},0`;
}
export const kvadrant = (e: number) => (e >= 50 ? 2 : 0) + (e % 10 > 4 ? 1 : 0);

const STISKA =
  /samomor|samopoškod|ubi(ti|l|la)? (bi )?se|(bi|hočem|želim) (se )?ubi|noče[mš] (več )?žive|ne (želim|vidim) (več )?(živeti|smisla)|konča(ti|m|l|la)? (s )?(svoj\w* |moj\w* )?življenj|(si|bom) kaj naredi|naredi(m|l|la|ti)? si (bom |bi )?kaj|vze(l|la|ti|mem)? si (bom |bi )?življenje|(bi|hočem|želim) umre|najraje bi umrl|(reže?m|rezati|porezati) se|da me ne bi bilo/i;
export const jeStiska = (t: string) => STISKA.test(t);

const KLJUC = "carify_odgovori";
export type IzbranPaket = "premium" | "letno";
export type Shramba = { email?: string; odgovori?: Odgovori; paket?: IzbranPaket };
export function preberi(): Shramba {
  try {
    return JSON.parse(window.localStorage.getItem(KLJUC) ?? "{}") as Shramba;
  } catch {
    return {};
  }
}
export function zapisi(x: Shramba) {
  try {
    window.localStorage.setItem(KLJUC, JSON.stringify({ ...preberi(), ...x }));
  } catch {
    /* zasebno okno */
  }
}
export function pocisti() {
  try {
    window.localStorage.removeItem(KLJUC);
  } catch {
    /* zasebno okno */
  }
}
const KLJUC_IZVEDBE = "carify_izvedba";
/** Zadnja izbira glasu in dolžine; prvič sta izbrana Marjeta in srednja dolžina. */
export function zeljenaIzvedba(): { glas: Glas; dolzina: Dolzina } {
  const privzeta = { glas: "marjeta" as Glas, dolzina: "srednja" as Dolzina };
  try {
    return { ...privzeta, ...(JSON.parse(window.localStorage.getItem(KLJUC_IZVEDBE) ?? "{}") as object) };
  } catch {
    return privzeta;
  }
}
export function zapomniIzvedbo(x: { glas: Glas; dolzina: Dolzina }) {
  try {
    window.localStorage.setItem(KLJUC_IZVEDBE, JSON.stringify(x));
  } catch {
    /* zasebno okno */
  }
}
/** Zvok se ponavlja, dokler ne poteče izbrani čas; 0 pomeni brez konca. */
export const TRAJANJA_ZVOKA = [5, 10, 20, 0];
const KLJUC_ZVOKA = "carify_zvok_minute";
export function zeljeneMinute(): number {
  try {
    const x = window.localStorage.getItem(KLJUC_ZVOKA);
    return x !== null && TRAJANJA_ZVOKA.includes(Number(x)) ? Number(x) : 10;
  } catch {
    return 10;
  }
}
export function zapomniMinute(m: number) {
  try {
    window.localStorage.setItem(KLJUC_ZVOKA, String(m));
  } catch {
    /* zasebno okno */
  }
}
/** Sporočila prijave v slovenščini. */
export function napakaPrijave(s: string) {
  if (/invalid login/i.test(s)) return "E-naslov ali geslo ni pravilno.";
  if (/not confirmed/i.test(s)) return "Najprej potrdi e-naslov. Povezavo smo ti poslali po e-pošti.";
  if (/already registered/i.test(s)) return "S tem e-poštnim naslovom že obstaja račun. Prijavi se.";
  if (/rate limit|too many|seconds/i.test(s)) return "Preveč poskusov zapored. Počakaj minuto in poskusi znova.";
  if (/password/i.test(s)) return "Geslo je prešibko ali že uporabljeno. Izberi daljše.";
  return "Nekaj se je zataknilo. Poskusi znova.";
}
