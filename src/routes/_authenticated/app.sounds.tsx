import { createFileRoute } from "@tanstack/react-router";
import { Cloud, Trees, Waves, Flame, Wind, Moon } from "lucide-react";

export const Route = createFileRoute("/_authenticated/app/sounds")({
  component: Sounds,
});

const sounds = [
  { label: "Dež", icon: Cloud, tile: "mood-sage" },
  { label: "Gozd", icon: Trees, tile: "mood-forest" },
  { label: "Ocean", icon: Waves, tile: "mood-deep" },
  { label: "Ogenj", icon: Flame, tile: "mood-gold" },
  { label: "Veter", icon: Wind, tile: "mood-cream" },
  { label: "Noč", icon: Moon, tile: "mood-night" },
];

function Sounds() {
  return (
    <div className="mx-auto max-w-2xl px-5 pt-6 pb-10">
      <h1 className="font-display text-3xl font-bold">Zvoki narave</h1>
      <p className="mt-1 text-muted-foreground">Za fokus, sprostitev ali spanec.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
        {sounds.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.label}
              aria-label={`Predvajaj zvok ${s.label}`}
              className={`card-anim flex aspect-square flex-col items-center justify-center gap-3 rounded-3xl p-4 shadow-sm ${s.tile}`}
            >
              <Icon className="h-8 w-8" aria-hidden="true" />
              <span className="font-display text-base font-bold">{s.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
