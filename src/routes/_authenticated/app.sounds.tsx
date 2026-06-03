import { createFileRoute } from "@tanstack/react-router";
import { Cloud, Trees, Waves, Flame, Wind, Moon } from "lucide-react";

export const Route = createFileRoute("/_authenticated/app/sounds")({
  component: Sounds,
});

const sounds = [
  { label: "Dež", icon: Cloud, tile: "from-[#5cbdb9] to-[#2d8a9e]" },
  { label: "Gozd", icon: Trees, tile: "from-[#7d9b76] to-[#4a6741]" },
  { label: "Ocean", icon: Waves, tile: "from-[#67e8f9] to-[#0c2340]" },
  { label: "Ogenj", icon: Flame, tile: "from-[#ff8a5b] to-[#e85d3a]" },
  { label: "Veter", icon: Wind, tile: "from-[#94a3b8] to-[#475569]" },
  { label: "Noč", icon: Moon, tile: "from-[#a78bfa] to-[#312e81]" },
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
              className={`flex aspect-square flex-col items-center justify-center gap-3 rounded-3xl bg-gradient-to-br p-4 text-white shadow-sm ${s.tile}`}
            >
              <Icon className="h-8 w-8" />
              <span className="font-display text-base font-bold">{s.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
