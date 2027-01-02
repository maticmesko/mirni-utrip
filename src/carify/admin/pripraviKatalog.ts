import { baza } from "../podatki";

type Vrstica = { id: string; code: string };
async function dopolni(tabela: string, vrste: { code: string }[]): Promise<Map<string, string>> {
  const { error } = await baza.from(tabela).upsert(vrste, { onConflict: "code", ignoreDuplicates: true });
  if (error) throw error;
  const { data, error: e2 } = await baza.from(tabela).select("id, code").not("code", "is", null);
  if (e2) throw e2;
  return new Map((data as Vrstica[]).map((x) => [x.code, x.id]));
}

/** Vpiše manjkajoča imena meditacij, zvokov, vaj in rutin. Obstoječih, tudi preimenovanih, ne spreminja; brez posnetka ostanejo skrita. */
export async function pripraviKatalog() {
  const k = (await import("./katalog.json")).default;
  const { data, error } = await baza.from("content_items").select("code").not("code", "is", null);
  if (error) throw error;
  const { data: koraki, error: e2 } = await baza.from("routine_steps").select("content_id");
  if (e2) throw e2;
  const imamo = new Set((data as { code: string }[]).map((x) => x.code));
  const rutine = Object.entries(k.rutine as Record<string, { s: number; vaje: string[] }>);
  const stKorakov = rutine.reduce((a, [, r]) => a + r.vaje.length, 0);
  if (k.vsebine.every((x) => imamo.has(x.code)) && koraki.length >= stKorakov) return false;
  const vsebine = await dopolni("content_items", k.vsebine);
  const vaje = await dopolni("exercises", k.vaje);
  const { error: e3 } = await baza.from("routine_steps").upsert(
    rutine.flatMap(([koda, r]) => r.vaje.map((v, i) => ({ content_id: vsebine.get(koda), position: i + 1, exercise_id: vaje.get(v), seconds: r.s, rest_seconds: 10 }))),
    { onConflict: "content_id,position", ignoreDuplicates: true },
  );
  if (e3) throw e3;
  return true;
}
