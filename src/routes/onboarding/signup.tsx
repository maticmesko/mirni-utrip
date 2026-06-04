import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { readOnboarding, clearOnboarding } from "@/lib/onboarding-store";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Mail } from "lucide-react";

export const Route = createFileRoute("/onboarding/signup")({
  ssr: false,
  component: SignupStep,
});

function SignupStep() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<"free" | "premium_monthly" | "lifetime">("free");

  const [editingEmail, setEditingEmail] = useState(false);

  useEffect(() => {
    const d = readOnboarding();
    if (d.email) setEmail(d.email);
    else setEditingEmail(true);
    if (d.name) setName(d.name);
    if (d.plan) setPlan(d.plan);
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Geslo mora imeti vsaj 6 znakov.");
      return;
    }
    if (password !== confirm) {
      toast.error("Gesli se ne ujemata.");
      return;
    }
    if (!email) {
      toast.error("Manjka e-pošta. Začni vprašalnik znova.");
      return;
    }
    setLoading(true);
    const { error, data } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name, onboarding: readOnboarding() },
        emailRedirectTo: `${window.location.origin}/app`,
      },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    clearOnboarding();
    if (plan !== "free") {
      toast.success("Račun ustvarjen! Pripravljamo plačilo…");
      toast.message("Stripe povezava bo aktivna v naslednjem koraku.");
    } else {
      toast.success("Račun ustvarjen!");
    }
    if (data.session) navigate({ to: "/app", replace: true });
  };

  const planLabel =
    plan === "lifetime" ? "CARIFY Lifetime — 89 €" :
    plan === "premium_monthly" ? "CARIFY Premium — 6,99 €/mes" :
    "Brezplačni paket";

  return (
    <OnboardingShell
      step={5}
      total={5}
      back="/onboarding/plan"
      title={name ? `${name}, še zadnji korak` : "Še zadnji korak"}
      subtitle={`Izbran paket: ${planLabel}`}
    >
      <form onSubmit={onSubmit} className="space-y-4 rounded-3xl bg-card p-6 shadow-sm">
        {!editingEmail && email ? (
          <div className="flex items-center gap-3 rounded-2xl bg-muted/60 px-4 py-3 text-sm">
            <Mail className="h-4 w-4 text-primary" />
            <span className="truncate font-medium">{email}</span>
            <button
              type="button"
              onClick={() => setEditingEmail(true)}
              className="ml-auto text-xs font-semibold text-primary underline"
            >
              Spremeni
            </button>
          </div>
        ) : (
          <div className="space-y-1.5">
            <Label htmlFor="email">E-pošta</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tvoj@email.si"
              autoFocus
            />
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="password">Izberi geslo</Label>
          <Input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Vsaj 6 znakov" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="confirm">Ponovi geslo</Label>
          <Input id="confirm" type="password" required minLength={6} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Še enkrat geslo" />
          {confirm && confirm !== password && (
            <p className="text-xs text-destructive">Gesli se ne ujemata.</p>
          )}
        </div>
        <Button type="submit" disabled={loading} size="lg" className="w-full rounded-full bg-primary py-6 text-base font-semibold">
          {loading ? "Trenutek…" : plan === "free" ? "Ustvari račun" : "Ustvari račun in plačaj"}
        </Button>
      </form>
      <p className="mt-4 text-center text-xs text-muted-foreground">
        Že imaš račun? <Link to="/auth" className="font-semibold text-foreground underline">Prijavi se</Link>
      </p>
    </OnboardingShell>
  );
}
