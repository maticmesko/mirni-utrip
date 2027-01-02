import { NIC_POSEBNEGA, type NacrtTedna, type Odgovori } from "@/lib/anketa";
import { normalizeCategory } from "@/lib/content";
import { CASI, jePripravljena, potrebe, tocke, type Vsebina } from "./podatki";

const DNI = 7;
/** Skupine v istem vrstnem redu kot možnosti pri vprašanju »Kaj ti je najbližje?«. */
const VRSTA: Record<string, number> = { meditacije: 0, spanje: 0, afirmacije: 0, "dihalne-vaje": 1, zvoki: 2, joga: 3, raztezanje: 4 };
const vrsta = (i: Vsebina) => VRSTA[normalizeCategory(i.category)] ?? 0;
/** Ali vaja ustreza temu, kar človeka obremenjuje. */
const LAJSA: ((i: Vsebina) => boolean)[] = [
  (i) => potrebe(i).some((p) => p === 0 || p === 4),
  (i) => /odnos|drug(ih|imi|ega|e)\b|zamer|naklonjen|dobrot|prijazn|meje/i.test(`${i.title} ${i.description ?? ""}`),
  (i) => potrebe(i).includes(1) || normalizeCategory(i.category) === "spanje",
  (i) => ["joga", "raztezanje"].includes(normalizeCategory(i.category)) || /telo|telesu|napet|mišic|ramen|vrat/i.test(`${i.title} ${i.description ?? ""}`),
  (i) => potrebe(i).includes(4) || /misl|premlev|glav/i.test(`${i.title} ${i.description ?? ""}`),
];

/** Stalno »naključje« med 0 in 1: isto seme in ista vaja dasta vedno isto vrednost. */
export function zreb(seme: number, kljuc: string) {
  let h = (2166136261 ^ seme) >>> 0;
  for (let i = 0; i < kljuc.length; i++) h = Math.imul(h ^ kljuc.charCodeAt(i), 16777619) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
export const novoSeme = () => Math.floor(Math.random() * 2_000_000_000);

export const datum = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const poldne = (x: string) => new Date(`${x}T12:00:00`);
export const danNacrta = (n: NacrtTedna, danes = new Date()) => Math.round((poldne(datum(danes)).getTime() - poldne(n.od).getTime()) / 86_400_000);

export type Opravljeno = { content_id: string; completed_at: string };

/**
 * Sedemdnevni načrt iz odgovorov. Prejšnji teden vpliva na novega: opravljene vaje se umaknejo svežim,
 * več je vrst, ki jih človek res dela, in kdor je vadil manj kot tri dni, dobi eno vajo na dan.
 */
export function sestaviNacrt(vse: Vsebina[], o: Odgovori, x: { premium: boolean; od?: string; teden?: number; prej?: Opravljeno[] }): NacrtTedna {
  const teden = x.teden ?? 0;
  const seme = (o.s ?? 0) + teden * 7919;
  const pripravljene = vse.filter(jePripravljena);
  const cas = CASI[o.kd] ?? "vecer";
  const prej = x.prej ?? [];
  const narejene = new Set(prej.map((p) => p.content_id));
  const poVrstah = new Map<number, number>();
  for (const p of prej) {
    const i = vse.find((v) => v.id === p.content_id);
    if (i) poVrstah.set(vrsta(i), (poVrstah.get(vrsta(i)) ?? 0) + 1);
  }
  const malo = teden > 0 && new Set(prej.map((p) => datum(new Date(p.completed_at)))).size < 3;
  const zeli = o.zv ?? [];
  const breme = (o.br ?? []).filter((b) => b !== NIC_POSEBNEGA);

  const osnova = new Map(pripravljene.map((i) => {
    let t = tocke(i, o.n, cas, o, true) + 30 * zreb(seme, i.id);
    if (zeli.length) t += zeli.includes(vrsta(i)) ? 45 : -20;
    if (zeli.includes(2) && vrsta(i) === 2) t += 25;
    if (breme.some((b) => LAJSA[b]?.(i))) t += 25;
    if (narejene.has(i.id)) t -= 25;
    return [i.id, t + 8 * Math.min(3, poVrstah.get(vrsta(i)) ?? 0)];
  }));
  const uporabljene = new Map<string, number>();
  const najboljsa = (nabor: Vsebina[], dodatek: (i: Vsebina) => number) => {
    let izbrana: Vsebina | undefined;
    let naj = -Infinity;
    for (const i of nabor) {
      const t = osnova.get(i.id)! - 130 * (uporabljene.get(i.id) ?? 0) + dodatek(i);
      if (t > naj) [izbrana, naj] = [i, t];
    }
    if (izbrana) uporabljene.set(izbrana.id, (uporabljene.get(izbrana.id) ?? 0) + 1);
    return izbrana;
  };

  // Zvok je glavna vaja samo, kadar si ga človek izbere; sicer dopolni vodeno vajo.
  const vodene = pripravljene.filter((i) => vrsta(i) !== 2 || zeli.includes(2));
  // Obljubljeni čas velja več kot raznolikost: raje ponovi kratko vajo, kot da predlaga skoraj dvakrat daljšo.
  const vCasu = vodene.filter((i) => o.dl > 1 || i.duration_minutes <= (o.dl ? 12 : 6));
  const glavne = vCasu.length > 1 ? vCasu : vodene;
  const odprte = glavne.filter((i) => !i.is_premium);
  const dnevi: string[][] = [];
  let vceraj = -1;
  for (let d = 0; d < DNI; d++) {
    // Brez Premiuma je prvi dan vedno odprt, da se načrt ne začne pri ključavnici.
    const nabor = d === 0 && !x.premium && odprte.length ? odprte : glavne.length ? glavne : pripravljene;
    const a = najboljsa(nabor, (i) => (vrsta(i) === vceraj ? -25 : 0));
    if (!a) break;
    const dan = [a.id];
    const ostane = o.dl === 1 ? 10 - a.duration_minutes : Infinity;
    if (o.dl > 0 && !malo && ostane >= 3) {
      const b = najboljsa(pripravljene.filter((i) => i.id !== a.id && (vrsta(i) === 2 || i.duration_minutes <= ostane)), (i) => (vrsta(i) === vrsta(a) ? -50 : 0));
      if (b) dan.push(b.id);
    }
    vceraj = vrsta(a);
    dnevi.push(dan);
  }
  return { od: x.od ?? datum(), teden, dnevi };
}

export type DanPogleda = { d: number; datum: Date; vaje: { i: Vsebina; opravljena: boolean }[] };
/** Načrt za prikaz. Vsaka opravljena vaja obkljuka eno ponovitev, na kateri koli dan tedna. */
export function pogledNacrta(n: NacrtTedna, vse: Vsebina[], opravljeno: Opravljeno[]): DanPogleda[] {
  const ostalo = opravljeno.filter((o) => datum(new Date(o.completed_at)) >= n.od).map((o) => o.content_id);
  return n.dnevi.map((ids, d) => {
    const dan = poldne(n.od);
    dan.setDate(dan.getDate() + d);
    return { d, datum: dan, vaje: ids.flatMap((id) => {
      const i = vse.find((v) => v.id === id && jePripravljena(v));
      if (!i) return [];
      const k = ostalo.indexOf(id);
      if (k >= 0) ostalo.splice(k, 1);
      return [{ i, opravljena: k >= 0 }];
    }) };
  });
}
/** Nov načrt potrebuje, kdor ga še nima, komur se je teden iztekel ali je vsebina kakega dneva izginila. */
export const jeZastarel = (n: NacrtTedna | undefined, vse: Vsebina[], danes = new Date()) =>
  !n?.dnevi?.length || danNacrta(n, danes) >= DNI || danNacrta(n, danes) < 0 || pogledNacrta(n, vse, []).some((d) => !d.vaje.length);
