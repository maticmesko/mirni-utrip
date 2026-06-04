import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { writeOnboarding, readOnboarding } from "@/lib/onboarding-store";
import { Brain, Moon, Sparkles, Wind, Sun, Heart } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/onboarding/")({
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
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    const d = readOnboarding();
    setName(d.name ?? "");
    setSelected(d.reason ?? null);
  }, []);

  const pick = (key: string) => {
    if (!name.trim()) return;
    setSelected(key);
    writeOnboarding({ reason: key, name: name.trim() });
    setTimeout(() => navigate({ to: "/onboarding/mood" }), 180);
  };

  return (
    <OnboardingShell step={1} total={5} title="Najprej — kako ti je ime?" subtitle="Da te bomo lahko nagovorili po imenu.">
      <div className="mb-6 space-y-2">
        <Label htmlFor="name">Tvoje ime</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => name.trim() && writeOnboarding({ name: name.trim() })}
          placeholder="Npr. Ana"
          className="h-12 rounded-2xl text-base"
        />
      </div>

      <h2 className="font-display text-lg font-bold">
        {name.trim() ? `${name.trim()}, zakaj si tu?` : "Zakaj si tu?"}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">Izberi, kaj ti je trenutno najpomembnejše.</p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {reasons.map((r) => {
          const Icon = r.icon;
          const active = selected === r.key;
          const disabled = !name.trim();
          return (
            <button
              key={r.key}
              type="button"
              disabled={disabled}
              onClick={() => pick(r.key)}
              className={`card-anim flex aspect-square flex-col items-start justify-between rounded-3xl p-5 text-left shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                active ? "bg-primary text-primary-foreground ring-2 ring-primary" : "bg-card"
              }`}
            >
              <Icon className="h-7 w-7 opacity-90" />
              <span className="font-display text-lg font-bold leading-tight">{r.label}</span>
            </button>
          );
        })}
      </div>
      {!name.trim() && (
        <p className="mt-4 text-center text-xs text-muted-foreground">Vpiši ime za nadaljevanje.</p>
      )}
    </OnboardingShell>
  );
}
