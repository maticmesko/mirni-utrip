import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { writeOnboarding, readOnboarding } from "@/lib/onboarding-store";

export const Route = createFileRoute("/onboarding/mood")({
  ssr: false,
  component: MoodStep,
});

const moods = [
  { key: "izcrpan", emoji: "😴", label: "Izčrpan/a" },
  { key: "tesnoben", emoji: "😟", label: "Tesnoben/a" },
  { key: "nevtralen", emoji: "😐", label: "Nevtralno" },
  { key: "ok", emoji: "🙂", label: "Kar v redu" },
  { key: "umirjen", emoji: "😌", label: "Umirjen/a" },
  { key: "srecen", emoji: "😊", label: "Srečen/a" },
];

function MoodStep() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>(null);
  const [name, setName] = useState<string>("");

  useEffect(() => {
    const d = readOnboarding();
    setSelected(d.mood ?? null);
    setName(d.name ?? "");
  }, []);

  const pick = (key: string) => {
    setSelected(key);
    writeOnboarding({ mood: key });
    setTimeout(() => navigate({ to: "/onboarding/goal" }), 180);
  };

  return (
    <OnboardingShell
      step={3}
      total={5}
      back="/onboarding/reason"
      title={name ? `Kako se počutiš danes, ${name}?` : "Kako se počutiš danes?"}
      subtitle="Brez sodbe — samo trenuten občutek."
    >
      <div className="grid grid-cols-3 gap-3">
        {moods.map((m) => {
          const active = selected === m.key;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => pick(m.key)}
              className={`card-anim flex aspect-square flex-col items-center justify-center gap-2 rounded-3xl shadow-sm transition-all ${
                active ? "bg-primary text-primary-foreground ring-2 ring-primary" : "bg-card"
              }`}
            >
              <span className="text-3xl" aria-hidden>{m.emoji}</span>
              <span className="text-xs font-semibold">{m.label}</span>
            </button>
          );
        })}
      </div>
    </OnboardingShell>
  );
}
