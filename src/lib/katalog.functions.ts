import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { hasActivePremium } from "@/lib/access";
import type { JavnaMnenja } from "@/lib/mnenja.server";
import { CONTENT_COLUMNS, hasRecording, normalizeCategory, zaKatalog, type ContentItem, type KatalogVsebina } from "@/lib/content";

export type PrvaStranPodatki = {
  mnenja: JavnaMnenja; vsebine: KatalogVsebina[]; placila: boolean; izvor: string;
  vzorec: { url: string; naslov: string; meditacija: boolean } | null;
};

/** Vse za prvo stran: pravi katalog in ena brezplačna meditacija, ki jo lahko vsak posluša v celoti. */
export const prvaStran = createServerFn({ method: "GET" }).handler(async (): Promise<PrvaStranPodatki> => {
  const { izvor } = await import("@/lib/izvor.server");
  const { javnaMnenja } = await import("@/lib/mnenja.server");
  const { placilaVklopljena } = await import("@/lib/stripe.server");
  const mnenja = await javnaMnenja();
  const izhod: PrvaStranPodatki = { mnenja, vsebine: [], placila: placilaVklopljena(), izvor: izvor(), vzorec: null };
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin.from("content_items").select(CONTENT_COLUMNS).limit(300);
    const vse = (data ?? []) as unknown as ContentItem[];
    // Poti do datotek ostanejo na strežniku; brskalnik izve le, ali posnetek obstaja.
    izhod.vsebine = vse.map((i) => zaKatalog(i, false));
    const med = (i: ContentItem) => normalizeCategory(i.category) === "meditacije";
    const v = vse.filter((i) => !i.is_premium && hasRecording(i) && i.media_type !== "video")
      .sort((a, b) => Number(med(b)) - Number(med(a)) || Number(b.is_featured) - Number(a.is_featured) || a.duration_minutes - b.duration_minutes)[0];
    if (v) {
      const pot = v.media_url!.trim();
      const url = /^https?:\/\//i.test(pot) ? pot : (await supabaseAdmin.storage.from("content-media").createSignedUrl(pot, 6 * 3600)).data?.signedUrl;
      if (url) izhod.vzorec = { url, naslov: v.title, meditacija: med(v) };
    }
  } catch (e) {
    console.error("prvaStran", e);
  }
  return izhod;
});

/** Katalog za vprašalnik, še pred prijavo. */
export const javniKatalog = createServerFn({ method: "GET" }).handler(async (): Promise<KatalogVsebina[]> => {
  const { beriKatalog } = await import("@/lib/katalog.server");
  return beriKatalog(false);
});

/** Katalog za aplikacijo: dostop preverimo na strežniku. */
export const mojKatalog = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<KatalogVsebina[]> => {
    const [{ data: sub }, { data: admin }] = await Promise.all([
      context.supabase.from("subscriptions").select("plan_type, status, expires_at").eq("user_id", context.userId).maybeSingle(),
      context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
    ]);
    const { beriKatalog } = await import("@/lib/katalog.server");
    return beriKatalog(admin === true || hasActivePremium(sub));
  });
