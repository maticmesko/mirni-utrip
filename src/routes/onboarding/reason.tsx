import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { writeOnboarding, readOnboarding } from "@/lib/onboarding-store";
import { Brain, Moon, Sparkles, Wind, Sun, Heart } from "lucide-react";

export const Route = createFileRoute("/onboarding/reason")({
  ssr: false,
  component: ReasonStep,
});

const reasons = [
  { key: "stres", label: "Manj stresa", icon: Sparkles },
  { key: "spanec", label: "Boljši spanec", icon: Moon },
  { key: "tesnoba", label: "Manj tesnobe", icon: Wind },
  { key: "energija", label: "Več energije", icon: Sun },
  { key: "fokus", label: "Več fokusa", icon: Brain },
  { key: "skrb", label: "Skrb zase", icon: Heart },
];

function ReasonStep() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>(null);
  const [name, setName] = useState("");

  useEffect(() => {
    const d = readOnboarding();
    setSelected(d.reason ?? null);
    setName(d.name ?? "");
  }, []);

  const pick = (key: string) => {
    setSelected(key);
    writeOnboarding({ reason: key });
    setTimeout(() => navigate({ to: "/onboarding/mood" }), 180);
  };

  return (
    <OnboardingShell
      step={2}
      total={5}
      back="/onboarding/welcome"
      title={name ? `${name}, zakaj si tu?` : "Zakaj si tu?"}
      subtitle="Izberi, kaj ti je trenutno najpomembnejše."
    >
      <div className="grid grid-cols-2 gap-3">
        {reasons.map((r) => {
          const Icon = r.icon;
          const active = selected === r.key;
          return (
            <button
              key={r.key}
              type="button"
              onClick={() => pick(r.key)}
              className={`card-anim flex aspect-square flex-col items-start justify-between rounded-3xl p-5 text-left shadow-sm transition-all ${
                active ? "bg-primary text-primary-foreground ring-2 ring-primary" : "bg-card"
              }`}
            >
              <Icon className="h-7 w-7 opacity-90" />
              <span className="font-display text-lg font-bold leading-tight">{r.label}</span>
            </button>
          );
        })}
      </div>
    </OnboardingShell>
  );
}
