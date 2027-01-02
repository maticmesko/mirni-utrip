import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { SubscriptionInfo } from "@/lib/access";

export type Narocnina = SubscriptionInfo & { cancel_at_period_end?: boolean; purchased_at?: string | null; withdrawal_requested_at?: string | null };
export const KLJUC_DOSTOPA = ["app-access"] as const;

/** Edini vir za naročnino in vlogo v brskalniku: uporabljata ga predvajalnik in aplikacija. */
export function useAccess() {
  return useQuery({
    queryKey: KLJUC_DOSTOPA,
    queryFn: async () => {
      const { data: s } = await supabase.auth.getSession();
      const userId = s.session?.user.id;
      if (!userId) return { sub: null as Narocnina | null, isAdmin: false };
      const [sub, admin] = await Promise.all([
        supabase.from("subscriptions").select("*").eq("user_id", userId).maybeSingle(),
        supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
      ]);
      if (sub.error) throw sub.error;
      return { sub: (sub.data ?? null) as Narocnina | null, isAdmin: admin.data === true };
    },
    staleTime: 60_000,
  });
}
