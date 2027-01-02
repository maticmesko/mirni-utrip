import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canAccessContent, veljavnostPovezave } from "@/lib/access";
import { jeRutina, type KorakRutine } from "@/lib/content";

const BUCKET = "content-media";
const THUMB_TTL_SECONDS = 24 * 60 * 60;

export type MediaUrlResult =
  | { ok: true; url: string; expiresAt: number }
  | { ok: false; reason: "not_found" | "no_media" | "premium" | "error" };

export const getMediaUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ contentId: z.string().uuid(), izvedba: z.string().uuid().optional() }).parse(input))
  .handler(async ({ data, context }): Promise<MediaUrlResult> => {
    const { supabase, userId } = context;

    // Vrstico preberemo s strežniškim ključem, da znamo ločiti "ni dostopa" od "ne obstaja".
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: item, error } = await supabaseAdmin
      .from("content_items")
      .select("id, is_premium, media_url, media_type, duration_minutes")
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

    const { potPosnetka } = await import("@/lib/katalog.server");
    const path = jeRutina(item) ? "" : await potPosnetka(item.id, item.media_url, data.izvedba);
    if (!path) return { ok: false, reason: "no_media" };

    // Trajanje pri vsebini velja za najkrajšo izvedbo, zato daljšim podaljšamo veljavnost.
    const ttl = veljavnostPovezave(data.izvedba || item.media_type === "sound" ? { ...item, duration_minutes: Math.max(25, item.duration_minutes) } : item);
    // Admin lahko vpiše tudi zunanjo povezavo; te ne podpisujemo.
    if (/^https?:\/\//i.test(path)) {
      return { ok: true, url: path, expiresAt: Date.now() + ttl * 1000 };
    }

    const { data: signed, error: signError } = await supabaseAdmin.storage
      .from(BUCKET)
      .createSignedUrl(path, ttl);
    if (signError || !signed?.signedUrl) {
      console.error("getMediaUrl sign error", signError);
      return { ok: false, reason: "error" };
    }
    return {
      ok: true,
      url: signed.signedUrl,
      expiresAt: Date.now() + ttl * 1000,
    };
  });

/** Sličice vsebin (naslovnice) za prijavljene uporabnike. Podpiše samo poti, zapisane pri vsebinah. */
export const getThumbnailUrls = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async (): Promise<Record<string, string>> => {
    // Naslovnice plačljivih vsebin so del predogleda, zato jih dobi vsak prijavljen.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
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

export type RutinaResult = { ok: true; koraki: KorakRutine[] } | { ok: false; reason: "premium" | "no_media" | "error" };

/** Vaje ene rutine po vrsti, s podpisanimi povezavami. Dostop preverimo enako kot pri posnetkih. */
export const getRutina = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((x: unknown) => z.object({ contentId: z.string().uuid() }).parse(x))
  .handler(async ({ data, context }): Promise<RutinaResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: item, error } = await supabaseAdmin.from("content_items").select("id, is_premium, media_type").eq("id", data.contentId).maybeSingle();
    if (error) return { ok: false, reason: "error" };
    if (!item || !jeRutina(item)) return { ok: false, reason: "no_media" };
    if (item.is_premium) {
      const [{ data: sub }, { data: admin }] = await Promise.all([
        context.supabase.from("subscriptions").select("plan_type, status, expires_at").eq("user_id", context.userId).maybeSingle(),
        context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
      ]);
      if (!canAccessContent(item, sub, admin === true)) return { ok: false, reason: "premium" };
    }
    const { data: vrste, error: e2 } = await supabaseAdmin.from("routine_steps")
      .select("position, seconds, rest_seconds, exercises(title, cue, media_url)").eq("content_id", item.id).order("position");
    if (e2) {
      console.error("getRutina", e2);
      return { ok: false, reason: "error" };
    }
    type Vrsta = { seconds: number; rest_seconds: number; exercises: { title: string; cue: string | null; media_url: string | null } | null };
    const koraki = (vrste ?? []) as unknown as Vrsta[];
    const poti = koraki.map((k) => k.exercises?.media_url?.trim() ?? "");
    if (!poti.length || poti.some((p) => !p)) return { ok: false, reason: "no_media" };
    const razlicne = [...new Set(poti)];
    const { data: podpisi, error: e3 } = await supabaseAdmin.storage.from(BUCKET).createSignedUrls(razlicne, 3 * 3600);
    const url = new Map(razlicne.map((p, i) => [p, podpisi?.[i]?.signedUrl ?? ""]));
    if (e3 || [...url.values()].some((u) => !u)) return { ok: false, reason: "error" };
    return { ok: true, koraki: koraki.map((k, i) => ({ naslov: k.exercises!.title, namig: k.exercises!.cue, s: k.seconds, odmor: k.rest_seconds, url: url.get(poti[i]!)! })) };
  });
