import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Crown, LogOut, Settings, Sparkles, Moon, Sun, KeyRound, Shield } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "@/hooks/use-theme";

export const Route = createFileRoute("/_authenticated/app/profile")({
  ssr: false,
  component: Profile,
});

type Sub = { plan_type: string; status: string; expires_at: string | null };

function Profile() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [sub, setSub] = useState<Sub | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      setEmail(u.user.email ?? "");
      const { data: p } = await supabase.from("profiles").select("full_name").eq("user_id", u.user.id).maybeSingle();
      setName(p?.full_name ?? "");
      const { data: s } = await supabase.from("subscriptions").select("plan_type, status, expires_at").eq("user_id", u.user.id).maybeSingle();
      setSub(s as Sub | null);
      const { data: adminCheck } = await supabase.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
      setIsAdmin(!!adminCheck);
    })();
  }, []);

  const isPremium = sub?.plan_type === "lifetime" || (sub?.plan_type === "premium_monthly" && sub?.status === "active");

  const logout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
  };

  const changePassword = async () => {
    if (!email) return;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return toast.error(error.message);
    toast.success("Poslali smo ti e-pošto s povezavo za spremembo gesla.");
  };

  return (
    <div className="mx-auto max-w-2xl px-5 pt-6 pb-10">
      <h1 className="font-display text-3xl font-bold">Profil</h1>

      <div className="mt-6 flex items-center gap-4 rounded-3xl bg-card p-5 shadow-sm">
        <div className="grid h-14 w-14 place-items-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
          {(name || email || "?").slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-lg font-bold">{name || "Član CARIFY"}</h2>
          <p className="truncate text-sm text-muted-foreground">{email}</p>
        </div>
      </div>

      {/* Subscription card */}
      <div className={`mt-4 overflow-hidden rounded-3xl p-5 shadow-sm ${isPremium ? "bg-gradient-to-br from-gold to-gold-soft text-night-deep" : "bg-gradient-to-br from-primary to-sage text-primary-foreground"}`}>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-90">
          {isPremium ? <Crown className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
          {isPremium ? "Premium član" : "Brezplačen račun"}
        </div>
        <h3 className="mt-2 font-display text-2xl font-bold">
          {sub?.plan_type === "lifetime" ? "Doživljenjski dostop" : isPremium ? "Premium mesečno" : "Nadgradi v Premium"}
        </h3>
        <p className="mt-1 text-sm opacity-90">
          {isPremium ? "Imaš poln dostop do vseh vsebin." : "Odkleni vse meditacije, programe in zvoke."}
        </p>
        {!isPremium && (
          <Link to="/app/paywall">
            <Button className="mt-4 rounded-full bg-night-deep text-foreground hover:bg-night">Nadgradi</Button>
          </Link>
        )}
      </div>

      <ThemeRow />

      <div className="mt-4 divide-y divide-border rounded-3xl bg-card shadow-sm card-anim">
        {isAdmin && (
          <Link to="/admin" className="flex w-full items-center gap-3 px-5 py-4 text-left text-sm font-semibold">
            <Shield className="h-4 w-4 text-primary" aria-hidden="true" /> Admin panel
          </Link>
        )}
        <button onClick={changePassword} className="flex w-full items-center gap-3 px-5 py-4 text-left text-sm font-semibold">
          <KeyRound className="h-4 w-4 text-muted-foreground" aria-hidden="true" /> Spremeni geslo
        </button>
        <button className="flex w-full items-center gap-3 px-5 py-4 text-left text-sm font-semibold">
          <Settings className="h-4 w-4 text-muted-foreground" aria-hidden="true" /> Nastavitve
        </button>
        <button onClick={logout} className="flex w-full items-center gap-3 px-5 py-4 text-left text-sm font-semibold text-destructive">
          <LogOut className="h-4 w-4" aria-hidden="true" /> Odjava
        </button>
      </div>
    </div>
  );
}

function ThemeRow() {
  const { theme, toggle, mounted } = useTheme();
  const isDark = mounted && theme === "dark";
  return (
    <div className="card-anim mt-4 flex items-center justify-between rounded-3xl bg-card p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-accent text-accent-foreground">
          {isDark ? <Moon className="h-4 w-4" aria-hidden="true" /> : <Sun className="h-4 w-4" aria-hidden="true" />}
        </span>
        <div>
          <p className="text-sm font-semibold">Videz</p>
          <p className="text-xs text-muted-foreground">{isDark ? "Temni način" : "Svetli način"}</p>
        </div>
      </div>
      <button
        onClick={toggle}
        aria-label="Preklopi videz"
        aria-pressed={isDark}
        className="relative h-7 w-12 rounded-full bg-muted transition-colors data-[on=true]:bg-primary"
        data-on={isDark}
      >
        <span
          className="absolute top-0.5 h-6 w-6 rounded-full bg-card shadow transition-transform"
          style={{ transform: isDark ? "translateX(22px)" : "translateX(2px)" }}
        />
      </button>
    </div>
  );
}
