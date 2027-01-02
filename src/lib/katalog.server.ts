import { CONTENT_COLUMNS, zaKatalog, type KatalogVsebina } from "@/lib/content";

/** Seznam vseh vsebin, tudi plačljivih, brez tistega, česar uporabnik brez dostopa ne sme dobiti. */
export async function beriKatalog(imaDostop: boolean): Promise<KatalogVsebina[]> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("content_items")
    .select(CONTENT_COLUMNS)
    .order("created_at", { ascending: false })
    .order("id")
    .limit(1000);
  if (error) throw error;
  return ((data ?? []) as unknown as KatalogVsebina[]).map((i) => zaKatalog(i, imaDostop));
}
