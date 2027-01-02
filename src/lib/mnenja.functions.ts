import { createServerFn } from "@tanstack/react-start";

export type JavnaMnenja = { izjave: { besedilo: string; ime: string; kraj: string }[]; ocena: number | null; stevilo: number };

/** Prvo stran napolnijo samo prava, odobrena mnenja s privolitvijo. Ocena se pokaže od desete naprej. */
export const javnaMnenja = createServerFn({ method: "GET" }).handler(async (): Promise<JavnaMnenja> => {
  const prazno: JavnaMnenja = { izjave: [], ocena: null, stevilo: 0 };
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabaseAdmin as any;
    const [{ data: i }, { data: o }] = await Promise.all([
      db.from("reviews").select("comment, display_name, place").eq("approved", true).eq("consent_public", true).not("comment", "is", null).order("created_at", { ascending: false }).limit(3),
      // V povprečje gredo le ocene, ki so odobrene in imajo privolitev za objavo.
      db.from("reviews").select("rating").eq("approved", true).eq("consent_public", true).limit(5000),
    ]);
    const ocene = ((o ?? []) as { rating: number }[]).map((x) => x.rating);
    return {
      izjave: ((i ?? []) as { comment: string; display_name: string | null; place: string | null }[]).map((x) => ({ besedilo: x.comment, ime: x.display_name ?? "", kraj: x.place ?? "" })),
      ocena: ocene.length >= 10 ? Math.round((ocene.reduce((a, b) => a + b, 0) / ocene.length) * 10) / 10 : null,
      stevilo: ocene.length,
    };
  } catch (e) {
    console.error("javnaMnenja", e);
    return prazno;
  }
});
