import { CONTENT_COLUMNS, zaKatalog, type Izvedba, type KatalogVsebina } from "@/lib/content";

type VrstaIzvedbe = { id: string; content_id: string; voice: Izvedba["glas"]; length: Izvedba["dolzina"]; duration_seconds: number };

/** Glasovi in dolžine po vsebinah, brez poti do datotek. */
export async function beriIzvedbe(): Promise<Map<string, Izvedba[]>> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const m = new Map<string, Izvedba[]>();
  // Supabase vrne največ 1000 vrstic naenkrat; 113 meditacij v šestih izvedbah jih je 678.
  for (let od = 0; ; od += 1000) {
    const { data, error } = await supabaseAdmin.from("content_variants").select("id, content_id, voice, length, duration_seconds").order("id").range(od, od + 999);
    if (error) throw error;
    const vrste = (data ?? []) as unknown as VrstaIzvedbe[];
    for (const v of vrste) m.set(v.content_id, [...(m.get(v.content_id) ?? []), { id: v.id, glas: v.voice, dolzina: v.length, s: v.duration_seconds }]);
    if (vrste.length < 1000) return m;
  }
}

/** Seznam vseh vsebin, tudi plačljivih, brez tistega, česar uporabnik brez dostopa ne sme dobiti. */
export async function beriKatalog(imaDostop: boolean): Promise<KatalogVsebina[]> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [{ data, error }, izvedbe] = await Promise.all([
    supabaseAdmin.from("content_items").select(CONTENT_COLUMNS).order("created_at", { ascending: false }).order("id").limit(1000),
    beriIzvedbe(),
  ]);
  if (error) throw error;
  return ((data ?? []) as unknown as KatalogVsebina[]).map((i) => ({ ...zaKatalog(i, imaDostop), izvedbe: izvedbe.get(i.id) }));
}

/** Pot do datoteke: izbrana izvedba, če pripada tej vsebini, sicer privzeti posnetek. */
export async function potPosnetka(contentId: string, privzeta: string | null, izvedba?: string): Promise<string> {
  if (izvedba) {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin.from("content_variants").select("media_url").eq("id", izvedba).eq("content_id", contentId).maybeSingle();
    const pot = (data as { media_url: string } | null)?.media_url?.trim();
    if (pot) return pot;
  }
  return privzeta?.trim() ?? "";
}
