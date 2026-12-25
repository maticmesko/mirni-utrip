import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/components/app/Logo";
import { Sparkles, Moon, Wind, Sun, Brain, Heart, Play } from "lucide-react";
import catMeditation from "@/assets/cat-meditation.jpg";
import catBreathing from "@/assets/cat-breathing.jpg";
import catSleep from "@/assets/cat-sleep.jpg";
import catSounds from "@/assets/cat-sounds.jpg";
import { useContentItems } from "@/components/player/use-content";
import { usePlayer } from "@/components/player/PlayerProvider";
import { ContentRow } from "@/components/player/ContentRow";
import { categoryLabel, hasRecording, normalizeCategory, type ContentItem } from "@/lib/content";

export const Route = createFileRoute("/_authenticated/app/")({
  head: () => ({ meta: [{ title: "Domov – CARIFY" }] }),
  component: AppHome,
});

const moods = [
  { label: "Manj stresa", icon: Sparkles, tile: "mood-gold" },
  { label: "Boljši spanec", icon: Moon, tile: "mood-night" },
  { label: "Pomiri tesnobo", icon: Wind, tile: "mood-sage" },
  { label: "Več energije", icon: Sun, tile: "mood-cream" },
  { label: "Fokus & mir", icon: Brain, tile: "mood-deep" },
  { label: "Skrb zase", icon: Heart, tile: "mood-forest" },
];

const fallbackImages: Record<string, string> = {
  meditacije: catMeditation,
  "dihalne-vaje": catBreathing,
  spanje: catSleep,
  zvoki: catSounds,
};

function AppHome() {
  const hour = new Date().getHours();
  const greet = hour < 11 ? "Dobro jutro" : hour < 18 ? "Dober dan" : "Dober večer";
  const { data: items = [], isLoading, isError } = useContentItems();
  const { open, canAccess } = usePlayer();

  // Najprej vsebine, ki jih uporabnik lahko takoj predvaja, nato izpostavljene.
  const rank = (i: ContentItem) =>
    (hasRecording(i) ? 0 : 4) + (canAccess(i) ? 0 : 2) + (i.is_featured ? 0 : 1);
  const sorted = [...items].sort((a, b) => rank(a) - rank(b));
  const hero = sorted.find((i) => hasRecording(i) && canAccess(i));
  const todays = sorted.filter((i) => i.id !== hero?.id).slice(0, 4);

  return (
    <div className="mx-auto max-w-2xl px-5 pt-6">
      <header className="flex items-center justify-between">
        <Logo className="h-7" />
        <Link to="/app/profile" aria-label="Profil" className="grid h-9 w-9 place-items-center rounded-full bg-sage-soft text-sm font-bold text-primary">M</Link>
      </header>

      <h1 className="mt-6 font-display text-3xl font-bold">{greet} 👋</h1>
      <p className="mt-1 text-muted-foreground">Kako si danes?</p>

      {/* Današnja vsebina iz knjižnice */}
      {hero ? (
        <button
          type="button"
          onClick={() => open(hero)}
          className="card-anim mt-6 block w-full overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-sage p-6 text-left text-primary-foreground"
        >
          <p className="text-xs font-semibold uppercase tracking-wider opacity-80">
            {categoryLabel(hero.category)} · {hero.duration_minutes} min
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold">{hero.title}</h2>
          {hero.description && <p className="mt-1 text-sm opacity-90">{hero.description}</p>}
          <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur">
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> Predvajaj
          </span>
        </button>
      ) : (
        <Link to="/app/library" className="card-anim mt-6 block overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-sage p-6 text-primary-foreground">
          <p className="text-xs font-semibold uppercase tracking-wider opacity-80">Vzemi si 5 minut zase</p>
          <h2 className="mt-2 font-display text-2xl font-bold">Razišči knjižnico</h2>
          <p className="mt-1 text-sm opacity-90">Meditacije, dihalne vaje, spanje in zvoki na enem mestu.</p>
        </Link>
      )}

      {/* Mood */}
      <h3 className="mt-10 font-display text-lg font-semibold">Kaj iščeš?</h3>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
        {moods.map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.label}
              to="/app/library"
              aria-label={m.label}
              className={`card-anim flex aspect-[5/4] flex-col justify-between rounded-2xl p-4 ${m.tile}`}
            >
              <Icon className="h-5 w-5 opacity-90" aria-hidden="true" />
              <span className="font-display text-sm font-bold leading-tight">{m.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Vsebine iz baze */}
      <h3 className="mt-10 font-display text-lg font-semibold">Za danes</h3>
      <div className="mt-4 space-y-3 pb-6">
        {isLoading && <p className="text-sm text-muted-foreground">Nalaganje…</p>}
        {isError && <p className="text-sm text-destructive">Vsebin ni bilo mogoče naložiti.</p>}
        {todays.map((t) => {
          const fallback = fallbackImages[normalizeCategory(t.category)];
          return fallback ? (
            <ContentRow key={t.id} item={t} fallbackImage={fallback} />
          ) : (
            <ContentRow key={t.id} item={t} />
          );
        })}
        {!isLoading && !isError && items.length === 0 && (
          <p className="text-sm text-muted-foreground">Vsebine so na poti.</p>
        )}
      </div>
    </div>
  );
}
