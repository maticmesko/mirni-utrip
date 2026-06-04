import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { PricingCards } from "@/components/landing/PricingCards";
import { readOnboarding, type OnboardingAnswers } from "@/lib/onboarding-store";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/onboarding/plan")({
  ssr: false,
  component: PlanStep,
});

const reasonCopy: Record<string, string> = {
  stres: "manj stresa",
  spanec: "boljši spanec",
  tesnoba: "manj tesnobe",
  energija: "več energije",
  fokus: "boljši fokus",
  skrb: "več skrbi zase",
};

function PlanStep() {
  const [data, setData] = useState<OnboardingAnswers>({});
  useEffect(() => setData(readOnboarding()), []);

  const reason = data.reason ? reasonCopy[data.reason] : null;

  return (
    <OnboardingShell
      step={5}
      total={5}
      back="/onboarding/time"
      title="Tvoj načrt je pripravljen"
      subtitle={
        reason
          ? `Na podlagi tvojih odgovorov bomo CARIFY prilagodili za ${reason}.`
          : "Tvoj prilagojen načrt te čaka."
      }
    >
      <div className="mb-8 rounded-3xl border border-primary/20 bg-card p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-base font-bold">Tvoj personalizirani CARIFY</p>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              {reason && <li>· Fokus: <span className="font-semibold text-foreground">{reason}</span></li>}
              {data.time && <li>· Čas: <span className="font-semibold text-foreground">{data.time} min/dan</span></li>}
              {data.goal && <li>· Cilj: <span className="font-semibold text-foreground">{data.goal}</span></li>}
            </ul>
          </div>
        </div>
      </div>

      <h2 className="dot-title font-display text-xl font-bold">Izberi svoj paket</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Začni brezplačno. Nadgradi, ko boš pripravljen/a.
      </p>
      <div className="mt-6">
        <PricingCards ctaTo="/onboarding/signup" />
      </div>
    </OnboardingShell>
  );
}
