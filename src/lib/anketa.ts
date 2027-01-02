/** Vprašanja uvodne ankete. Vrstni red možnosti je shranjen v odgovorih, zato nove dodajaj samo na konec. */
export type NacrtTedna = { od: string; teden: number; dnevi: string[][] };
/** n cilj, br kaj obremenjuje, kd kdaj, dl koliko časa, iz izkušnje, zv najljubše vrste; s je seme, zaradi katerega imata dva z enakimi odgovori različna načrta. */
export type Odgovori = { n: number; kd: number; dl: number; iz: number; br?: number[]; zv?: number[]; s?: number; nacrt?: NacrtTedna };
export type KljucAnkete = "n" | "br" | "kd" | "dl" | "iz" | "zv";
export type VprasanjeAnkete = { k: KljucAnkete; t: string; p: string; m: string[]; vec?: boolean };

export const POTREBE = ["Manj stresa", "Boljši spanec", "Manj tesnobe", "Več energije", "Več zbranosti", "Čas zase"];
export const ANKETA: VprasanjeAnkete[] = [
  { k: "n", t: "Kaj bi ti danes najbolj pomagalo?", p: "Z odgovori sestavimo tvoj načrt. Pozneje jih lahko spremeniš.", m: POTREBE },
  { k: "br", t: "Kaj te najbolj obremenjuje?", p: "Izbereš lahko več možnosti ali nobene.", m: ["Služba ali šola", "Odnosi", "Slab spanec", "Napetost v telesu", "Preveč misli", "Nič posebnega"], vec: true },
  { k: "kd", t: "Kdaj si najlažje vzameš čas?", p: "Takrat ti bo Carify predlagal vajo.", m: ["Zjutraj", "Čez dan", "Zvečer", "Ponoči, ko ne morem spati"] },
  { k: "dl", t: "Koliko časa imaš na dan?", p: "Tudi pet minut na dan je dober začetek.", m: ["5 minut", "10 minut", "20 minut ali več"] },
  { k: "iz", t: "Koliko izkušenj imaš z meditacijo?", p: "Ni pomembno, koliko izkušenj imaš.", m: ["Šele začenjam", "Nekaj izkušenj že imam", "Meditiram redno"] },
  { k: "zv", t: "Kaj ti je najbližje?", p: "Izbereš lahko več možnosti ali nobene.", m: ["Vodene meditacije", "Dihanje", "Pomirjujoči zvoki", "Joga", "Raztezanje"], vec: true },
];
export const NIC_POSEBNEGA = 5;

export type Statistika = { izpolnili: number; brez: number; stevci: Record<KljucAnkete, { odgovorili: number; n: number[] }> };
/** Sešteje odgovore; iz rezultata ni mogoče razbrati, kdo je kaj odgovoril. */
export function sestej(vrste: (Partial<Odgovori> | null)[]): Statistika {
  const stevci = Object.fromEntries(ANKETA.map((a) => [a.k, { odgovorili: 0, n: a.m.map(() => 0) }])) as Statistika["stevci"];
  const polne = vrste.filter((o): o is Partial<Odgovori> => !!o);
  for (const o of polne) for (const a of ANKETA) {
    const x = o[a.k];
    const izbrane = [...new Set(Array.isArray(x) ? x : typeof x === "number" ? [x] : [])].filter((i) => Number.isInteger(i) && i >= 0 && i < a.m.length);
    if (!izbrane.length) continue;
    stevci[a.k].odgovorili++;
    for (const i of izbrane) stevci[a.k].n[i]!++;
  }
  return { izpolnili: polne.length, brez: vrste.length - polne.length, stevci };
}
