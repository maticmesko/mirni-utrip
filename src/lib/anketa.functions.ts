import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { sestej, type Odgovori, type Statistika } from "@/lib/anketa";

/** Skupni rezultati uvodne ankete za skrbnika. S strežnika gredo samo seštevki, brez imen in posameznih odgovorov. */
export const statistikaAnkete = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((x: unknown) => z.object({ dni: z.number().int().min(1).max(3650).nullable() }).parse(x))
  .handler(async ({ data, context }): Promise<Statistika> => {
    const { data: admin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (admin !== true) throw new Error("Unauthorized");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const meja = data.dni ? Date.now() - data.dni * 86_400_000 : 0;
    const vse: (Odgovori | null)[] = [];
    for (let od = 0; ; od += 1000) {
      const { data: v, error } = await supabaseAdmin.from("profiles").select("user_id, created_at, onboarding_completed_at, onboarding_answers").order("user_id").range(od, od + 999);
      if (error) throw new Error("Rezultatov ni bilo mogoče naložiti.");
      const vrste = (v ?? []) as unknown as { created_at: string; onboarding_completed_at: string | null; onboarding_answers: Odgovori | null }[];
      // Kdor je anketo izpolnil, šteje na dan izpolnitve, drugi na dan registracije.
      for (const x of vrste) if (new Date((x.onboarding_answers && x.onboarding_completed_at) || x.created_at).getTime() >= meja) vse.push(x.onboarding_answers);
      if (vrste.length < 1000) break;
    }
    return sestej(vse);
  });
