import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/app/Logo";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Novo geslo — CARIFY" },
      { name: "description", content: "Nastavi novo geslo za svoj CARIFY račun." },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Supabase places the recovery session in the URL hash and hydrates it automatically.
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return toast.error("Geslo mora imeti vsaj 6 znakov.");
    if (password !== confirm) return toast.error("Gesli se ne ujemata.");
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Geslo je posodobljeno.");
    navigate({ to: "/app", replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sage-soft/40 to-background px-5 py-10">
      <div className="mx-auto flex max-w-sm flex-col items-center">
        <Link to="/" className="mb-8"><Logo className="h-8" /></Link>
        <div className="w-full rounded-3xl border border-border bg-card p-7 shadow-sm">
          <h1 className="mb-2 text-xl font-semibold">Nastavi novo geslo</h1>
          <p className="mb-5 text-sm text-muted-foreground">
            {ready ? "Vpiši novo geslo za svoj račun." : "Preverjam povezavo za ponastavitev…"}
          </p>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="pass">Novo geslo</Label>
              <Input id="pass" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm">Ponovi geslo</Label>
              <Input id="confirm" type="password" required minLength={6} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              {confirm && confirm !== password && (
                <p className="text-xs text-destructive">Gesli se ne ujemata.</p>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={loading || !ready}>
              {loading ? "Shranjujem..." : "Shrani novo geslo"}
            </Button>
          </form>
          <div className="mt-5 text-center text-xs">
            <Link to="/auth" className="font-semibold text-primary underline">Nazaj na prijavo</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
