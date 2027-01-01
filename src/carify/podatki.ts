import { normalizeCategory, type ContentItem } from "@/lib/content";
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
};
export type Odgovori = { n: number; kd: number; dl: number; iz: number };
export const PRAZNI: Odgovori = { n: 0, kd: 0, dl: 0, iz: 0 };

export const POTREBE = ["Manj stresa", "Boljši spanec", "Manj tesnobe", "Več energije", "Več zbranosti", "Čas zase"];
export const ANKETA: [string, string, string[]][] = [
  ["Kaj bi ti danes najbolj pomagalo?", "Izberi eno možnost. Pozneje jo lahko spremeniš.", POTREBE],
  ["Kdaj si najlažje vzameš čas?", "Takrat ti bo Carify predlagal vajo.", ["Zjutraj", "Čez dan", "Zvečer", "Ponoči, ko ne morem spati"]],
  ["Koliko časa imaš na dan?", "Bolje vsak dan malo kot redko veliko.", ["5 minut", "10 minut", "20 minut ali več"]],
  ["Kako dobro poznaš meditacijo?", "Vsak odgovor je pravi.", ["Šele začenjam", "Nekaj izkušenj že imam", "Meditiram redno"]],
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

export const jeDihanje = (i: Vsebina) => i.media_type === "breathing" && (i.breath_pattern?.length ?? 0) >= 3;
export const jeZapis = (i: Vsebina) => i.media_type === "text";
/** Vaje, ki delujejo brez posnetka, in vsebine z naloženim posnetkom. */
export const jePripravljena = (i: Vsebina) => jeDihanje(i) || jeZapis(i) || !!i.media_url?.trim();
export const potrebe = (i: Vsebina) => (i.needs?.length ? i.needs : (PRIVZETE[normalizeCategory(i.category)] ?? [0]));
export const podnaslov = (i: Vsebina) => i.subtitle || PODNASLOV[normalizeCategory(i.category)] || i.category;
export const opisVrstice = (i: Vsebina) => `${podnaslov(i)}, ${jePripravljena(i) ? i.duration_minutes + " min" : "kmalu"}`;
export const slicica = (i: Vsebina, thumbs: Record<string, string> = {}) =>
  thumbs[i.id] ?? (jeDihanje(i) ? "" : `/carify/i_${i.image_key || SLIKA[normalizeCategory(i.category)] || "gozd"}.webp`);

/** Točke za osebno priporočilo: potreba, del dneva, razpoložljiv čas in dostop. */
function tocke(i: Vsebina, potreba: number, cas: Cas, dl: number, odprta: boolean, teza = 1) {
  const p = potrebe(i);
  const slug = normalizeCategory(i.category);
  const d = i.day_parts?.length ? i.day_parts : (PRIVZETI_DEL[slug] ?? ["dan", "vecer"]);
  let t = p[0] === potreba ? 100 : p.includes(potreba) ? 80 : 0;
  if (d.includes(cas)) t += (d.length === 1 ? 45 : 20) * teza;
  if (i.duration_minutes <= [5, 10, 60][dl]!) t += 15;
  if (cas === "noc" && slug === "spanje" && potreba !== 3 && potreba !== 4) t += 25;
  if (slug === "zvoki" && cas !== "noc") t -= 25;
  if (!odprta) t -= 22;
  if (!jePripravljena(i)) t -= 200;
  return t;
}
export function razvrsti(v: Vsebina[], potreba: number, cas: Cas, dl: number, odprta: (i: Vsebina) => boolean, teza = 1) {
  return v
    .map((i) => ({ i, t: tocke(i, potreba, cas, dl, odprta(i), teza) }))
    .sort((a, b) => b.t - a.t || a.i.title.localeCompare(b.i.title, "sl"))
    .map((x) => x.i);
}
export function trije(v: Vsebina[], o: Odgovori, odprta: (i: Vsebina) => boolean) {
  const r: Vsebina[] = [];
  for (const c of ["zora", "dan", "vecer"] as Cas[]) {
    const x = razvrsti(v, o.n, c, o.dl, odprta, 2).find((i) => !r.includes(i) && normalizeCategory(i.category) !== "zvoki");
    if (x) r.push(x);
  }
  return r;
}
export const povzetek = (o: Odgovori) =>
  `Za ${POTREBE[o.n]!.toLowerCase()}, najraje ${["zjutraj", "čez dan", "zvečer", "ponoči"][o.kd]} in ${["v petih minutah", "v desetih minutah", "brez hitenja"][o.dl]}.`;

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
  /samomor|samopoškod|ubi(ti|l|la)? (bi )?se|(bi|hočem|želim) (se )?ubi|noče[mš] (več )?žive|ne (želim|vidim) (več )?(živeti|smisla)|konča(ti|m)? (svoje )?življenje|si kaj naredi|(bi|hočem|želim) umre|najraje bi umrl|(reže?m|rezati|porezati) se|da me ne bi bilo/i;
export const jeStiska = (t: string) => STISKA.test(t);

const KLJUC = "carify_odgovori";
export type Shramba = { email?: string; odgovori?: Odgovori };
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
/** Sporočila prijave v slovenščini. */
export function napakaPrijave(s: string) {
  if (/invalid login/i.test(s)) return "E-naslov ali geslo ni pravilno.";
  if (/not confirmed/i.test(s)) return "Najprej potrdi e-naslov. Povezavo smo ti poslali po e-pošti.";
  if (/already registered/i.test(s)) return "Ta e-naslov že ima račun. Prijavi se.";
  if (/rate limit|too many|seconds/i.test(s)) return "Preveč poskusov zapored. Počakaj minuto in poskusi znova.";
  if (/password/i.test(s)) return "Geslo je prešibko ali že uporabljeno. Izberi daljše.";
  return "Nekaj se je zataknilo. Poskusi znova.";
}
