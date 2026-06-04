import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { writeOnboarding, readOnboarding } from "@/lib/onboarding-store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/onboarding/")({
  ssr: false,
  component: NameStep,
});

function NameStep() {
  const navigate = useNavigate();
  const [name, setName] = useState("");

  useEffect(() => {
    setName(readOnboarding().name ?? "");
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/app", replace: true });
    });
  }, [navigate]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    writeOnboarding({ name: trimmed });
    navigate({ to: "/onboarding/welcome" });
  };

  return (
    <OnboardingShell
      step={1}
      total={5}
      title="Kako ti je ime?"
      subtitle="Da te bomo lahko nagovorili po imenu in pot naredili bolj osebno."
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <Input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Npr. Ana"
          maxLength={40}
          className="h-14 rounded-2xl border-2 bg-card px-5 text-lg"
        />
        <Button
          type="submit"
          size="lg"
          disabled={!name.trim()}
          className="h-14 w-full rounded-full bg-primary text-base font-semibold"
        >
          Nadaljuj <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          Brez sodbe. Brez hitenja. Tvoj tempo.
        </p>
      </form>
    </OnboardingShell>
  );
}
