import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { writeOnboarding, readOnboarding } from "@/lib/onboarding-store";
import { saveLeadOnboarding } from "@/lib/leads.functions";
import { useServerFn } from "@tanstack/react-start";

export const Route = createFileRoute("/onboarding/time")({
  ssr: false,
  component: TimeStep,
});

const times = [
  { key: 3, label: "3 min", desc: "Mini odmor" },
  { key: 5, label: "5 min", desc: "Hitra sprostitev" },
  { key: 10, label: "10 min", desc: "Globlje" },
  { key: 20, label: "20 min", desc: "Polna seja" },
];

function TimeStep() {
  const navigate = useNavigate();
  const save = useServerFn(saveLeadOnboarding);
  const [selected, setSelected] = useState<number | null>(null);
  const [name, setName] = useState<string>("");

  useEffect(() => {
    const d = readOnboarding();
    setSelected(d.time ?? null);
    setName(d.name ?? "");
  }, []);

  const pick = async (key: number) => {
    setSelected(key);
    writeOnboarding({ time: key });
    const all = { ...readOnboarding(), time: key };
    if (all.email) {
      await save({
        data: {
          email: all.email,
          data: { reason: all.reason, mood: all.mood, goal: all.goal, time: all.time },
        },
      }).catch(() => undefined);
    }
    setTimeout(() => navigate({ to: "/onboarding/preparing" }), 180);
  };

  return (
    <OnboardingShell
      step={5}
      total={5}
      back="/onboarding/goal"
      title={name ? `${name}, koliko časa dnevno?` : "Koliko časa dnevno?"}
      subtitle="Tudi malo šteje. Vsak dan."
    >
      <div className="grid grid-cols-2 gap-3">
        {times.map((t) => {
          const active = selected === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => pick(t.key)}
              className={`card-anim flex aspect-square flex-col items-center justify-center gap-1 rounded-3xl shadow-sm transition-all ${
                active ? "bg-primary text-primary-foreground ring-2 ring-primary" : "bg-card"
              }`}
            >
              <span className="font-display text-3xl font-extrabold">{t.label}</span>
              <span className={`text-xs ${active ? "opacity-90" : "text-muted-foreground"}`}>{t.desc}</span>
            </button>
          );
        })}
      </div>
    </OnboardingShell>
  );
}
