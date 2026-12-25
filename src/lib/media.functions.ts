import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canAccessContent } from "@/lib/access";

const BUCKET = "content-media";
/** Podpisan URL velja 6 ur: dovolj za dolge posnetke; brskalnik ga ob poteku zamenja. */
const MEDIA_TTL_SECONDS = 6 * 60 * 60;
const THUMB_TTL_SECONDS = 24 * 60 * 60;

export type MediaUrlResult =
  | { ok: true; url: string; expiresAt: number }
  | { ok: false; reason: "not_found" | "no_media" | "premium" | "error" };

export const getMediaUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ contentId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }): Promise<MediaUrlResult> => {
    const { supabase, userId } = context;

    const { data: item, error } = await supabase
      .from("content_items")
      .select("id, is_premium, media_url")
      .eq("id", data.contentId)
      .maybeSingle();
    if (error) {
      console.error("getMediaUrl content error", error);
      return { ok: false, reason: "error" };
    }
    if (!item) return { ok: false, reason: "not_found" };

    // Dostop preverimo na strežniku, preden izdamo povezavo.
    if (item.is_premium) {
      const [{ data: sub, error: subError }, { data: isAdmin, error: roleError }] =
        await Promise.all([
          supabase
            .from("subscriptions")
            .select("plan_type, status, expires_at")
            .eq("user_id", userId)
            .maybeSingle(),
          supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
        ]);
      if (subError) console.error("getMediaUrl subscription error", subError);
      if (roleError) console.error("getMediaUrl role error", roleError);
      if (!canAccessContent(item, sub, isAdmin === true)) {
        return { ok: false, reason: "premium" };
      }
    }

    const path = item.media_url?.trim();
    if (!path) return { ok: false, reason: "no_media" };

    // Admin lahko vpiše tudi zunanjo povezavo; te ne podpisujemo.
    if (/^https?:\/\//i.test(path)) {
      return { ok: true, url: path, expiresAt: Date.now() + MEDIA_TTL_SECONDS * 1000 };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signed, error: signError } = await supabaseAdmin.storage
      .from(BUCKET)
      .createSignedUrl(path, MEDIA_TTL_SECONDS);
    if (signError || !signed?.signedUrl) {
      console.error("getMediaUrl sign error", signError);
      return { ok: false, reason: "error" };
    }
    return {
      ok: true,
      url: signed.signedUrl,
      expiresAt: Date.now() + MEDIA_TTL_SECONDS * 1000,
    };
  });

/** Sličice vsebin (naslovnice) za prijavljene uporabnike. Podpiše samo poti, zapisane pri vsebinah. */
export const getThumbnailUrls = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Record<string, string>> => {
    const { data: rows, error } = await context.supabase
      .from("content_items")
      .select("id, thumbnail_url")
      .not("thumbnail_url", "is", null)
      .order("id")
      .limit(1000);
    if (error) {
      console.error("getThumbnailUrls error", error);
      return {};
    }
    const out: Record<string, string> = {};
    const toSign: { id: string; path: string }[] = [];
    for (const r of rows ?? []) {
      const p = r.thumbnail_url?.trim();
      if (!p) continue;
      if (/^https?:\/\//i.test(p)) out[r.id] = p;
      else toSign.push({ id: r.id, path: p });
    }
    if (toSign.length > 0) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: signed, error: signError } = await supabaseAdmin.storage
        .from(BUCKET)
        .createSignedUrls(
          toSign.map((t) => t.path),
          THUMB_TTL_SECONDS,
        );
      if (signError) console.error("getThumbnailUrls sign error", signError);
      (signed ?? []).forEach((s, i) => {
        const t = toSign[i];
        if (t && s.signedUrl && !s.error) out[t.id] = s.signedUrl;
      });
    }
    return out;
  });
