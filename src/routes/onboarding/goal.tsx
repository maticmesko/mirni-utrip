import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { writeOnboarding, readOnboarding } from "@/lib/onboarding-store";

export const Route = createFileRoute("/onboarding/goal")({
  ssr: false,
  component: GoalStep,
});

const goals = [
  { key: "umirjenost", label: "Umirjenost in mir", desc: "Vodene meditacije za vsak dan." },
  { key: "spanec", label: "Boljši spanec", desc: "Pravljice za odrasle, večerni rituali." },
  { key: "tesnoba", label: "Pomiri tesnobo", desc: "Dihalne vaje in 60-sekundne pavze." },
  { key: "rast", label: "Osebna rast", desc: "Dnevnik, hvaležnost, fokus." },
];

function GoalStep() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>(null);
  const [name, setName] = useState<string>("");

  useEffect(() => {
    const d = readOnboarding();
    setSelected(d.goal ?? null);
    setName(d.name ?? "");
  }, []);

  const pick = (key: string) => {
    setSelected(key);
    writeOnboarding({ goal: key });
    setTimeout(() => navigate({ to: "/onboarding/time" }), 180);
  };

  return (
    <OnboardingShell
      step={3}
      total={5}
      back="/onboarding/mood"
      title={name ? `${name}, kateri cilj te najbolj nagovori?` : "Kateri cilj te najbolj nagovori?"}
    >
      <div className="space-y-3">
        {goals.map((g) => {
          const active = selected === g.key;
          return (
            <button
              key={g.key}
              type="button"
              onClick={() => pick(g.key)}
              className={`card-anim w-full rounded-2xl p-5 text-left shadow-sm transition-all ${
                active ? "bg-primary text-primary-foreground ring-2 ring-primary" : "bg-card"
              }`}
            >
              <h3 className="font-display text-lg font-bold">{g.label}</h3>
              <p className={`mt-1 text-sm ${active ? "opacity-90" : "text-muted-foreground"}`}>{g.desc}</p>
            </button>
          );
        })}
      </div>
    </OnboardingShell>
  );
}
