import { createFileRoute } from "@tanstack/react-router";
import { Cloud, Trees, Waves, Flame, Wind, Moon, Music, Lock, Pause, type LucideIcon } from "lucide-react";
import { useContentItems } from "@/components/player/use-content";
import { usePlayer } from "@/components/player/PlayerProvider";
import { hasRecording, normalizeCategory } from "@/lib/content";

export const Route = createFileRoute("/_authenticated/app/sounds")({
  head: () => ({ meta: [{ title: "Zvoki – CARIFY" }] }),
  component: Sounds,
});

const tiles = ["mood-sage", "mood-forest", "mood-deep", "mood-gold", "mood-cream", "mood-night"];

const iconRules: [RegExp, LucideIcon][] = [
  [/dež|dez|nevihta/i, Cloud],
  [/gozd/i, Trees],
  [/ocean|morj|val/i, Waves],
  [/kamin|ogenj/i, Flame],
  [/veter|šum|sum/i, Wind],
  [/noč|noc/i, Moon],
];

function iconFor(title: string): LucideIcon {
  return iconRules.find(([re]) => re.test(title))?.[1] ?? Music;
}

function Sounds() {
  const { data: items = [], isLoading, isError } = useContentItems();
  const { open, canAccess, accessReady, track, status } = usePlayer();
  const sounds = items
    .filter((i) => normalizeCategory(i.category) === "zvoki")
    .sort((a, b) => a.title.localeCompare(b.title, "sl"));

  return (
    <div className="mx-auto max-w-2xl px-5 pt-6 pb-10">
      <h1 className="font-display text-3xl font-bold">Zvoki narave</h1>
      <p className="mt-1 text-muted-foreground">Za fokus, sprostitev ali spanec.</p>

      {isLoading && <p className="mt-6 text-sm text-muted-foreground">Nalaganje…</p>}
      {isError && <p className="mt-6 text-sm text-destructive">Zvokov ni bilo mogoče naložiti.</p>}
      {!isLoading && !isError && sounds.length === 0 && (
        <p className="mt-6 text-sm text-muted-foreground">Zvoki še niso dodani.</p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
        {sounds.map((s, idx) => {
          const locked = accessReady && !canAccess(s);
          const available = hasRecording(s);
          const playing = track?.id === s.id && (status === "playing" || status === "loading");
          const Icon = playing ? Pause : iconFor(s.title);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => open(s)}
              aria-label={
                locked
                  ? `${s.title} – Premium vsebina`
                  : available
                    ? `Predvajaj zvok ${s.title}`
                    : `${s.title} – posnetek še ni na voljo`
              }
              className={`card-anim relative flex aspect-square flex-col items-center justify-center gap-3 rounded-3xl p-4 text-center shadow-sm ${tiles[idx % tiles.length]} ${
                track?.id === s.id ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
              }`}
            >
              {locked && (
                <span className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-night-deep/60 text-gold">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              )}
              <Icon className="h-8 w-8" aria-hidden="true" />
              <span className="font-display text-base font-bold leading-tight">{s.title}</span>
              {!available && !locked && (
                <span className="text-[11px] font-medium opacity-80">Posnetek še ni na voljo</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
