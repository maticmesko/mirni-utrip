import { describe, expect, it } from "vitest";
import { dniZVajo, jeStiska, PRAZNI, razvrsti, trajanjeBesedilo, type Vsebina } from "@/carify/podatki";
import { sestej, type Odgovori } from "@/lib/anketa";
import { datum, jeZastarel, pogledNacrta, sestaviNacrt } from "@/carify/nacrt";
import { pripravljeni } from "@/carify/Programi";
import { mapaZa, preberiKodo, vrstaPosnetka } from "@/carify/admin/skupno";
import { delOb, potek, zacetekVaje } from "@/carify/potek";
import { jeOdprta, najblizja, type Dolzina, type Glas, type Izvedba } from "@/lib/content";
import { veljavenPodpis, vObrazec } from "@/lib/stripe.server";

const v = (title: string, x: Partial<Vsebina> = {}): Vsebina => ({
  id: title, title, description: null, category: "meditacije", duration_minutes: 5, is_premium: false, is_featured: false, media_type: "audio", media_url: "da", thumbnail_url: null,
  difficulty: "Začetnik", needs: [0], day_parts: ["vecer"], ...x,
});
const vsi = () => true;
const trije = (x: Vsebina[], o: Odgovori, f: () => boolean) => razvrsti(x, o.n, (["zora", "dan", "vecer", "noc"] as const)[o.kd]!, o, f).slice(0, 3);

describe("priporočila", () => {
  it("noč in pet minut ne dasta jutranje ali daljše vaje, kadar obstaja primerna", () => {
    const r = trije([v("jutro", { needs: [1], day_parts: ["zora"] }), v("dolga", { needs: [1], day_parts: ["noc"], duration_minutes: 45 }), v("prava", { needs: [0, 1], day_parts: ["noc"] })], { n: 1, kd: 3, dl: 0, iz: 0 }, vsi);
    expect(r[0]!.title).toBe("prava");
  });
  it("več časa odpre tudi daljše vaje", () => {
    const vse = [v("kratka", { needs: [2, 1], day_parts: ["noc"] }), v("dolga", { needs: [1], day_parts: ["noc"], duration_minutes: 45 })];
    expect(trije(vse, { n: 1, kd: 3, dl: 2, iz: 1 }, vsi)[0]!.title).toBe("dolga");
    expect(trije(vse, { n: 1, kd: 3, dl: 0, iz: 1 }, vsi)[0]!.title).toBe("kratka");
  });
  it("izkušnje vplivajo na zahtevnost", () => {
    const vse = [v("lahka"), v("zahtevna", { difficulty: "Srednje" })];
    expect(trije(vse, { n: 0, kd: 2, dl: 0, iz: 0 }, vsi)[0]!.title).toBe("lahka");
    expect(trije(vse, { n: 0, kd: 2, dl: 0, iz: 2 }, vsi)[0]!.title).toBe("zahtevna");
  });
  it("vsebine brez posnetka so vedno zadaj, načrt pa ima največ tri vaje brez ponovitev", () => {
    const r = razvrsti([v("prazna", { media_url: null }), v("druga", { needs: [4], day_parts: ["zora"] })], 0, "vecer", PRAZNI, vsi);
    expect(r.map((x) => x.title)).toEqual(["druga", "prazna"]);
    const t = trije([v("a"), v("b"), v("c"), v("d")], PRAZNI, vsi);
    expect(new Set(t.map((x) => x.id)).size).toBe(3);
  });
});

describe("zaznavanje stiske", () => {
  it.each(["razmišljam o samomoru", "ubila bi se", "ubil bi se", "hočem se ubiti", "nočem več živeti", "ne želim več živeti", "ne vidim več smisla", "rad bi končal svoje življenje", "najraje bi umrla", "režem se", "samopoškodujem se", "naredil si bom kaj", "bolje bi bilo, da me ne bi bilo"])("zazna: %s", (t) => expect(jeStiska(t)).toBe(true));
  it.each(["ne morem zaspati", "ubijam čas", "ta film me je ubil od smeha", "režem čebulo", "danes je bilo lepo", "končal sem projekt"])("ne zazna: %s", (t) => expect(jeStiska(t)).toBe(false));
});

describe("vsebine in nalaganje", () => {
  it("dihalna vaja se odpre le z vzorcem", () => {
    expect(jeOdprta({ media_type: "breathing", breath_pattern: null })).toBe(false);
    expect(jeOdprta({ media_type: "breathing", breath_pattern: [4, 7, 8, 0] })).toBe(true);
  });
  it("video gre v svojo mapo, zamenjava pa ohrani vrsto", () => {
    expect(mapaZa({ type: "video/mp4", name: "a.mp4" })).toBe("video");
    expect(mapaZa({ type: "", name: "a.mp3" })).toBe("audio");
    expect(vrstaPosnetka(false, "meditacije", "sound")).toBe("sound");
    expect(vrstaPosnetka(true, "joga", "audio")).toBe("video");
  });
  it("slovenska množina", () => expect([1, 2, 3, 4, 5].map(dniZVajo)).toEqual(["Ta teden: 1 dan z vajo.", "Ta teden: 2 dneva z vajo.", "Ta teden: 3 dnevi z vajo.", "Ta teden: 4 dnevi z vajo.", "Ta teden: 5 dni z vajo."]));
});

describe("programi", () => {
  const p = [{ id: "p", title: "P", description: null, is_premium: false, number_of_days: 2 }];
  const d = [1, 2].map((n) => ({ program_id: "p", day_number: n, title: "D" + n, content_id: "a" }));
  it("nepopoln program ostane skrit", () => {
    expect(pripravljeni(p, d.slice(0, 1), [v("a")], new Map(), [])).toHaveLength(0);
    expect(pripravljeni(p, d, [v("a", { media_url: null })], new Map(), [])).toHaveLength(0);
  });
  it("ena opravljena vaja šteje za en dan", () => {
    const r = pripravljeni(p, d, [v("a")], new Map([["p", "2027-01-01"]]), [{ content_id: "a", completed_at: "2027-01-02" }]);
    expect(r[0]!.dnevi.map((x) => x.opravljen)).toEqual([true, false]);
  });
});

describe("Stripe", () => {
  it("gnezdene podatke zapiše v obrazec", () => expect(vObrazec({ a: { 0: { b: 1 } }, c: undefined })).toEqual([["a[0][b]", "1"]]));
  it("sprejme samo pravi in svež podpis", async () => {
    const t = 1_800_000_000;
    const { createHmac } = await import("node:crypto");
    const s = createHmac("sha256", "tajno").update(`${t}.{}`).digest("hex");
    expect(await veljavenPodpis("{}", `t=${t},v1=${s}`, "tajno", t * 1000)).toBe(true);
    expect(await veljavenPodpis("{ }", `t=${t},v1=${s}`, "tajno", t * 1000)).toBe(false);
    expect(await veljavenPodpis("{}", `t=${t},v1=${s}`, "tajno", (t + 999) * 1000)).toBe(false);
    expect(await veljavenPodpis("{}", null, "tajno")).toBe(false);
  });
});

describe("izvedbe, rutine in kode datotek", () => {
  const iz = (glas: Glas, dolzina: Dolzina, s: number): Izvedba => ({ id: glas + dolzina, glas, dolzina, s });
  const vse = [iz("marjeta", "kratka", 180), iz("marjeta", "dolga", 600), iz("matic", "srednja", 300)];
  it("najprej upošteva glas, potem najbližjo dolžino", () => {
    expect(najblizja(vse, "matic", "dolga")?.id).toBe("maticsrednja");
    expect(najblizja(vse, "marjeta", "dolga")?.id).toBe("marjetadolga");
    expect(najblizja([], "matic", "dolga")).toBeUndefined();
  });
  it("trajanje pokaže razpon dolžin", () => {
    expect(trajanjeBesedilo(v("a", { izvedbe: vse }))).toBe("3–10 min");
    expect(trajanjeBesedilo(v("a"))).toBe("5 min");
  });
  it("rutina ima pripravo, vaje in odmore brez odmora na koncu", () => {
    const d = potek([{ s: 40, odmor: 10 }, { s: 40, odmor: 0 }, { s: 30, odmor: 10 }]);
    expect(d.map((x) => x.tip)).toEqual(["priprava", "vaja", "odmor", "vaja", "vaja"]);
    expect(delOb(d, 4.9)?.tip).toBe("priprava");
    expect(delOb(d, 45)).toMatchObject({ tip: "odmor", i: 1 });
    expect(zacetekVaje(d, 2)).toBe(95);
    expect(delOb(d, 125)).toBeUndefined();
  });
  it("koda v imenu datoteke določi mesto", () => {
    expect(preberiKodo("med-001_marjeta_kratka.mp3")).toEqual({ vrsta: "izvedba", koda: "med-001", glas: "marjeta", dolzina: "kratka" });
    expect(preberiKodo("joga-05.mp4")).toEqual({ vrsta: "vaja", koda: "joga-05" });
    expect(preberiKodo("zvok-014.mp3")).toEqual({ vrsta: "vsebina", koda: "zvok-014" });
    expect(preberiKodo("Umiritev pred spanjem.mp3")).toBeNull();
    expect(preberiKodo("med-001_nekdo_kratka.mp3")).toBeNull();
  });
});

describe("sedemdnevni načrt", () => {
  const nabor = [
    ...Array.from({ length: 20 }, (_, i) => v(`med${i}`, { is_premium: i > 2, needs: [i % 6, 0], duration_minutes: 4 })),
    ...Array.from({ length: 5 }, (_, i) => v(`dih${i}`, { category: "dihalne-vaje", media_type: "breathing", breath_pattern: [4, 4, 4, 4], is_premium: i > 1, needs: [0, 2] })),
    ...Array.from({ length: 5 }, (_, i) => v(`joga${i}`, { category: "joga", media_type: "routine", is_premium: i > 1, needs: [0, 3] })),
    ...Array.from({ length: 40 }, (_, i) => v(`zvok${i}`, { category: "zvoki", media_type: "sound", is_premium: i > 1, needs: [0, 1] })),
  ];
  const o: Odgovori = { n: 0, kd: 2, dl: 0, iz: 0, br: [], zv: [], s: 1 };
  const ids = (x: Partial<Odgovori>) => sestaviNacrt(nabor, { ...o, ...x }, { premium: false }).dnevi;
  it("ima sedem različnih dni in se ob istem semenu ne spremeni", () => {
    expect(ids({})).toHaveLength(7);
    expect(new Set(ids({}).flat()).size).toBe(7);
    expect(ids({})).toEqual(ids({}));
  });
  it("dva z enakimi odgovori dobita različna načrta", () => {
    expect(new Set(Array.from({ length: 50 }, (_, s) => JSON.stringify(ids({ s: s * 101 })))).size).toBeGreaterThan(48);
  });
  it("prvi dan je brez Premiuma vedno odprt", () => {
    for (let s = 0; s < 40; s++) expect(nabor.find((i) => i.id === ids({ s })[0]![0])!.is_premium).toBe(false);
  });
  it("upošteva najljubšo vrsto in zvok kot glavno vajo le na željo", () => {
    const joga = (x: string[][]) => x.filter((d) => d[0]!.startsWith("joga")).length;
    expect(joga(ids({ zv: [3] }))).toBeGreaterThanOrEqual(4);
    expect(ids({}).flat().some((x) => x.startsWith("zvok"))).toBe(false);
    expect(ids({ zv: [2] }).flat().some((x) => x.startsWith("zvok"))).toBe(true);
  });
  it("več časa pomeni dve vaji, po tednu z malo vaje pa ostane ena", () => {
    expect(ids({ dl: 2 }).every((d) => d.length === 2)).toBe(true);
    expect(sestaviNacrt(nabor, { ...o, dl: 2 }, { premium: true, teden: 1, prej: [] }).dnevi.every((d) => d.length === 1)).toBe(true);
  });
  it("pet minut ostane pet minut, tudi če se mora kratka vaja ponoviti", () => {
    const malo = [v("a"), v("b"), v("c", { duration_minutes: 9 })];
    expect(sestaviNacrt(malo, o, { premium: true }).dnevi.flat()).not.toContain("c");
  });
  it("opravljena vaja obkljuka eno ponovitev, po sedmih dneh načrt poteče", () => {
    const n = { od: datum(), teden: 0, dnevi: [["med1"], ["med1"], ["med2"]] };
    const x = pogledNacrta(n, nabor, [{ content_id: "med1", completed_at: new Date().toISOString() }]);
    expect(x.map((d) => d.vaje[0]!.opravljena)).toEqual([true, false, false]);
    expect(jeZastarel(n, nabor)).toBe(false);
    expect(jeZastarel(n, nabor, new Date(Date.now() + 7 * 86_400_000))).toBe(true);
    expect(jeZastarel(n, nabor.filter((i) => i.id !== "med2"))).toBe(true);
  });
});

describe("rezultati ankete", () => {
  it("sešteje eno in več izbir ter preskočene", () => {
    const s = sestej([{ n: 1, br: [0, 4], kd: 2, dl: 0, iz: 0, zv: [] }, { n: 1, kd: 2, dl: 1, iz: 0 }, null]);
    expect([s.izpolnili, s.brez]).toEqual([2, 1]);
    expect(s.stevci.n.n[1]).toBe(2);
    expect(s.stevci.br).toEqual({ odgovorili: 1, n: [1, 0, 0, 0, 1, 0] });
    expect(s.stevci.zv.odgovorili).toBe(0);
  });
});
