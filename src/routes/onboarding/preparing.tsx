import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { readOnboarding } from "@/lib/onboarding-store";
import { Sparkles, Check, Loader2 } from "lucide-react";
import { Logo } from "@/components/app/Logo";

export const Route = createFileRoute("/onboarding/preparing")({
  ssr: false,
  component: Preparing,
});

const steps = [
  "Analiziramo tvoje odgovore…",
  "Izbiramo najboljše vsebine zate…",
  "Pripravljamo tvoj personalizirani načrt…",
];

function Preparing() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [idx, setIdx] = useState(0);

  useEffect(() => setName(readOnboarding().name ?? ""), []);

  useEffect(() => {
    const t1 = setTimeout(() => setIdx(1), 1100);
    const t2 = setTimeout(() => setIdx(2), 2200);
    const t3 = setTimeout(() => navigate({ to: "/onboarding/plan", replace: true }), 3400);
    return () => {
      clearTimeout(t1); clearTimeout(t2); clearTimeout(t3);
    };
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-sage-soft/30 to-background">
      <header className="mx-auto max-w-xl px-5 py-5">
        <Logo className="h-7" />
      </header>
      <main className="mx-auto flex max-w-xl flex-col items-center px-5 pt-16 text-center">
        <div className="relative grid h-28 w-28 place-items-center rounded-full bg-primary/10">
          <span className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
          <Sparkles className="h-10 w-10 text-primary" />
        </div>
        <h1 className="mt-8 font-display text-3xl font-extrabold leading-tight md:text-4xl">
          {name ? `Trenutek, ${name}…` : "Trenutek…"}
        </h1>
        <p className="mt-2 text-muted-foreground">Pripravljamo tvoj personalizirani CARIFY.</p>

        <ul className="mt-10 w-full max-w-sm space-y-3 text-left">
          {steps.map((s, i) => {
            const done = i < idx;
            const active = i === idx;
            return (
              <li
                key={s}
                className={`flex items-center gap-3 rounded-2xl border bg-card px-4 py-3 text-sm shadow-sm transition-all ${
                  active ? "border-primary/40" : "border-border"
                }`}
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                  {done ? (
                    <Check className="h-4 w-4" />
                  ) : active ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-muted-foreground/40" />
                  )}
                </span>
                <span className={done ? "text-muted-foreground line-through" : "text-foreground"}>{s}</span>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
