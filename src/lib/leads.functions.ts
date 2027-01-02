import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const captureSchema = z.object({
  email: z.string().email().max(255),
  source: z.string().min(1).max(64).default("landing"),
  paket: z.enum(["premium", "letno"]).optional(),
});

export const captureLead = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => captureSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = data.email.trim().toLowerCase();
    // Prvi vir ostane, ponovna oddaja ga ne prepiše.
    const { error } = await supabaseAdmin.from("leads").upsert({ email, source: data.source }, { onConflict: "email", ignoreDuplicates: true });
    if (error) {
      console.error("captureLead error", error);
      return { ok: false };
    }
    if (data.paket) {
      const db = supabaseAdmin as any; // eslint-disable-line @typescript-eslint/no-explicit-any
      const { error: e2 } = await db.from("leads").update({ premium_interest: data.paket, premium_interest_at: new Date().toISOString() }).eq("email", email);
      if (e2) { console.error("captureLead zanimanje", e2); return { ok: false }; }
    }
    return { ok: true };
  });

/** Zanimanje za plačljivi paket zapišemo ločeno, e-naslov pa vzamemo iz prijave. */
export const zapisiZanimanje = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((x: unknown) => z.object({ paket: z.enum(["premium", "letno"]) }).parse(x))
  .handler(async ({ data, context }) => {
    const email = (context.claims as { email?: string }).email?.trim().toLowerCase();
    if (!email) return { ok: false };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any; // eslint-disable-line @typescript-eslint/no-explicit-any
    await db.from("leads").upsert({ email, source: "aplikacija" }, { onConflict: "email", ignoreDuplicates: true });
    const { error } = await db.from("leads").update({ premium_interest: data.paket, premium_interest_at: new Date().toISOString() }).eq("email", email);
    if (error) console.error("zapisiZanimanje", error);
    return { ok: !error };
  });
