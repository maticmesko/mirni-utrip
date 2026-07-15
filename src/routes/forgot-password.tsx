import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/app/Logo";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/forgot-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Pozabljeno geslo — CARIFY" },
      { name: "description", content: "Ponastavi svoje geslo za CARIFY račun." },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    setSent(true);
    toast.success("Preveri e-pošto za povezavo do ponastavitve gesla.");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sage-soft/40 to-background px-5 py-10">
      <div className="mx-auto flex max-w-sm flex-col items-center">
        <Link to="/" className="mb-8"><Logo className="h-8" /></Link>
        <div className="w-full rounded-3xl border border-border bg-card p-7 shadow-sm">
          <h1 className="mb-2 text-xl font-semibold">Pozabljeno geslo</h1>
          <p className="mb-5 text-sm text-muted-foreground">
            Vpiši svoj e-poštni naslov in poslali ti bomo povezavo za ponastavitev gesla.
          </p>
          {sent ? (
            <div className="rounded-2xl bg-muted/60 p-4 text-sm">
              Če račun s tem naslovom obstaja, smo poslali povezavo za ponastavitev gesla na <b>{email}</b>. Preveri tudi mapo z neželeno pošto.
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">E-pošta</Label>
                <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Pošiljam..." : "Pošlji povezavo"}
              </Button>
            </form>
          )}
          <div className="mt-5 text-center text-xs">
            <Link to="/auth" className="font-semibold text-primary underline">Nazaj na prijavo</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
