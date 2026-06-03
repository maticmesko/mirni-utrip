import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";

export type SubInfo = { plan_type: string; status: string; expires_at: string | null };

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    supabase.auth.getSession().then(({ data }) => { setUser(data.session?.user ?? null); setLoading(false); });
    return () => subscription.unsubscribe();
  }, []);
  return { user, loading };
}

export function isPremium(sub: SubInfo | null) {
  if (!sub) return false;
  if (sub.plan_type === "lifetime") return true;
  if (sub.plan_type === "premium_monthly" && sub.status === "active") {
    if (!sub.expires_at) return true;
    return new Date(sub.expires_at) > new Date();
  }
  return false;
}
