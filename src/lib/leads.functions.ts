import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const captureSchema = z.object({
  email: z.string().email().max(255),
  source: z.string().min(1).max(64).default("landing"),
});

export const captureLead = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => captureSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = data.email.trim().toLowerCase();
    const { error } = await supabaseAdmin
      .from("leads")
      .upsert({ email, source: data.source }, { onConflict: "email" });
    if (error) {
      console.error("captureLead error", error);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  });
