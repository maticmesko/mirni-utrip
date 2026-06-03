import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/components/app/Logo";
import { Sparkles, Moon, Wind, Sun, Brain, Heart, Play, Lock } from "lucide-react";
import catMeditation from "@/assets/cat-meditation.jpg";
import catBreathing from "@/assets/cat-breathing.jpg";
import catSleep from "@/assets/cat-sleep.jpg";

export const Route = createFileRoute("/_authenticated/app")({
  component: AppHome,
});

const moods = [
  { label: "Manj stresa", icon: Sparkles, tile: "bg-gradient-to-br from-[#f7c948] to-[#e89b3a] text-[#3a2a10]" },
  { label: "Boljši spanec", icon: Moon, tile: "bg-gradient-to-br from-[#a78bfa] to-[#6d5fc7] text-white" },
  { label: "Pomiri tesnobo", icon: Wind, tile: "bg-gradient-to-br from-[#5cbdb9] to-[#2d8a9e] text-white" },
  { label: "Več energije", icon: Sun, tile: "bg-gradient-to-br from-[#ff8a5b] to-[#e85d3a] text-white" },
  { label: "Fokus & mir", icon: Brain, tile: "bg-gradient-to-br from-[#7d9b76] to-[#4a6741] text-white" },
  { label: "Skrb zase", icon: Heart, tile: "bg-gradient-to-br from-[#f8a8b8] to-[#c45c7c] text-white" },
];

const todays = [
  { title: "Jutranji reset", tag: "MEDITACIJA · 5 min", img: catMeditation, premium: false },
  { title: "Box dihanje", tag: "DIHANJE · 3 min", img: catBreathing, premium: false },
  { title: "Globok spanec", tag: "SPANJE · 20 min", img: catSleep, premium: true },
];

function AppHome() {
  const hour = new Date().getHours();
  const greet = hour < 11 ? "Dobro jutro" : hour < 18 ? "Dober dan" : "Dober večer";

  return (
    <div className="mx-auto max-w-2xl px-5 pt-6">
      <header className="flex items-center justify-between">
        <Logo className="h-7" />
        <Link to="/app/profile" className="grid h-9 w-9 place-items-center rounded-full bg-sage-soft text-sm font-bold text-primary">M</Link>
      </header>

      <h1 className="mt-6 font-display text-3xl font-bold">{greet} 👋</h1>
      <p className="mt-1 text-muted-foreground">Kako si danes?</p>

      {/* Daily session hero */}
      <Link to="/app/library" className="mt-6 block overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-sage p-6 text-primary-foreground">
        <p className="text-xs font-semibold uppercase tracking-wider opacity-80">Začni dan</p>
        <h2 className="mt-2 font-display text-2xl font-bold">3-minutno umiritveno dihanje</h2>
        <p className="mt-1 text-sm opacity-90">Kratka tehnika za hiter reset.</p>
        <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur">
          <Play className="h-3.5 w-3.5 fill-current" /> Začni vajo
        </span>
      </Link>

      {/* Mood */}
      <h3 className="mt-10 font-display text-lg font-semibold">Kaj iščeš?</h3>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
        {moods.map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.label}
              to="/app/library"
              className={`flex aspect-[5/4] flex-col justify-between rounded-2xl p-4 ${m.tile}`}
            >
              <Icon className="h-5 w-5 opacity-90" />
              <span className="font-display text-sm font-bold leading-tight">{m.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Today's picks */}
      <h3 className="mt-10 font-display text-lg font-semibold">Za danes</h3>
      <div className="mt-4 space-y-3">
        {todays.map((t) => (
          <Link to="/app/library" key={t.title} className="flex items-center gap-4 rounded-2xl bg-card p-3 shadow-sm">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
              <img src={t.img} alt="" className="h-full w-full object-cover" />
              {t.premium && (
                <div className="absolute inset-0 grid place-items-center bg-night-deep/40">
                  <Lock className="h-4 w-4 text-white" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold tracking-[0.12em] text-primary">{t.tag}</p>
              <h4 className="mt-0.5 truncate font-display text-base font-bold">{t.title}</h4>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground">
              <Play className="h-4 w-4 fill-current" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
