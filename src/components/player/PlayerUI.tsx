import { useEffect, useState } from "react";
import {
  ChevronDown,
  Loader2,
  Moon,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  RotateCw,
  X,
} from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { categoryLabel, formatTime, isSound, normalizeCategory } from "@/lib/content";
import { SLEEP_MINUTES, usePlayer, usePlayerTime, type SleepMode } from "./PlayerProvider";

/** Mini predvajalnik nad spodnjo navigacijo. Dotik odpre celozaslonski pogled. */
export function MiniPlayer() {
  const { track, status, toggle, close, setExpanded, expanded, thumbs } = usePlayer();
  const { time, duration } = usePlayerTime();
  if (!track || expanded) return null;
  const img = thumbs[track.id];
  const pct = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;

  return (
    <div
      className="fixed inset-x-0 z-40 px-3"
      style={{ bottom: "calc(4.25rem + env(safe-area-inset-bottom))" }}
      role="region"
      aria-label="Predvajalnik"
    >
      <div className="mx-auto flex max-w-2xl items-center gap-2 overflow-hidden rounded-2xl border border-border bg-card p-2 shadow-lg">
        <button
          type="button"
          onClick={() => setExpanded(true)}
          aria-label={`Odpri predvajalnik: ${track.title}`}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-primary/80 to-sage">
            {img && <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-display text-sm font-bold">{track.title}</span>
            <span className="block truncate text-xs text-muted-foreground">
              {status === "error"
                ? "Napaka pri predvajanju"
                : `${categoryLabel(track.category)} · ${formatTime(time)}${duration ? ` / ${formatTime(duration)}` : ""}`}
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={toggle}
          aria-label={status === "playing" ? "Pavza" : "Predvajaj"}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
        >
          {status === "loading" ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : status === "playing" ? (
            <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={close}
          aria-label="Zapri predvajalnik"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mx-auto -mt-1 h-1 max-w-2xl px-4" aria-hidden="true">
        <div className="h-0.5 overflow-hidden rounded-full bg-primary/15">
          <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );

}

/** Celozaslonski pogled predvajalnika. */
export function FullPlayer() {
  const p = usePlayer();
  const { time, duration, sleepRemaining } = usePlayerTime();
  const [scrub, setScrub] = useState<number | null>(null);
  const [sleepOpen, setSleepOpen] = useState(false);
  const { track, expanded, setExpanded } = p;

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [expanded, setExpanded]);

  if (!track || !expanded) return null;

  const img = p.thumbs[track.id];
  const slug = normalizeCategory(track.category);
  const night = slug === "spanje" || slug === "zvoki";
  const shown = scrub ?? time;
  const sound = isSound(track);
  const sleepLabel =
    p.sleep === "end"
      ? "Do konca posnetka"
      : typeof p.sleep === "number" && sleepRemaining != null
        ? `Še ${formatTime(sleepRemaining)}`
        : "Časovnik za spanje";

  const pickSleep = (mode: SleepMode) => {
    p.setSleep(mode);
    setSleepOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Predvajalnik: ${track.title}`}
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-background"
    >
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setExpanded(false)}
            aria-label="Pomanjšaj predvajalnik"
            className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-sm"
          >
            <ChevronDown className="h-5 w-5" aria-hidden="true" />
          </button>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {categoryLabel(track.category)}
          </p>
          <button
            type="button"
            onClick={p.close}
            aria-label="Zapri predvajalnik"
            className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-sm"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div
          className={`relative mx-auto mt-8 grid aspect-square w-full max-w-[18rem] place-items-center overflow-hidden rounded-[2rem] shadow-lg ${
            night ? "mood-night" : "mood-forest"
          }`}
        >
          {img ? (
            <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <span
              className={`h-24 w-24 rounded-full bg-white/20 ${p.status === "playing" ? "breathe" : ""}`}
              aria-hidden="true"
            />
          )}
        </div>

        <h2 className="mt-8 text-center font-display text-2xl font-bold">{track.title}</h2>
        {track.description && (
          <p className="mt-2 text-center text-sm text-muted-foreground">{track.description}</p>
        )}

        <div className="mt-8">
          <Slider
            aria-label="Položaj v posnetku"
            min={0}
            max={duration > 0 ? duration : 1}
            step={1}
            value={[Math.min(shown, duration > 0 ? duration : 1)]}
            disabled={duration <= 0}
            onValueChange={(v) => setScrub(v[0] ?? 0)}
            onValueCommit={(v) => {
              p.seek(v[0] ?? 0);
              setScrub(null);
            }}
            className="py-2"
          />
          <div className="mt-1 flex justify-between text-xs tabular-nums text-muted-foreground">
            <span>{formatTime(shown)}</span>
            <span>{duration > 0 ? formatTime(duration) : "–:–"}</span>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => p.skip(-15)}
            aria-label="15 sekund nazaj"
            className="relative grid h-14 w-14 place-items-center rounded-full bg-card shadow-sm"
          >
            <RotateCcw className="h-7 w-7" aria-hidden="true" />
            <span className="absolute text-[9px] font-bold" aria-hidden="true">15</span>
          </button>
          <button
            type="button"
            onClick={p.toggle}
            aria-label={p.status === "playing" ? "Pavza" : "Predvajaj"}
            className="grid h-20 w-20 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg"
          >
            {p.status === "loading" ? (
              <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
            ) : p.status === "playing" ? (
              <Pause className="h-8 w-8 fill-current" aria-hidden="true" />
            ) : (
              <Play className="ml-1 h-8 w-8 fill-current" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => p.skip(15)}
            aria-label="15 sekund naprej"
            className="relative grid h-14 w-14 place-items-center rounded-full bg-card shadow-sm"
          >
            <RotateCw className="h-7 w-7" aria-hidden="true" />
            <span className="absolute text-[9px] font-bold" aria-hidden="true">15</span>
          </button>
        </div>

        {p.status === "error" && (
          <p role="alert" className="mt-4 text-center text-sm text-destructive">
            Posnetka ni bilo mogoče predvajati. Pritisni Predvajaj za nov poskus.
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setSleepOpen((v) => !v)}
            aria-expanded={sleepOpen}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold shadow-sm ${
              p.sleep ? "bg-primary text-primary-foreground" : "bg-card"
            }`}
          >
            <Moon className="h-4 w-4" aria-hidden="true" /> {sleepLabel}
          </button>
          {sound && (
            <button
              type="button"
              onClick={p.toggleLoop}
              aria-pressed={p.loop}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold shadow-sm ${
                p.loop ? "bg-primary text-primary-foreground" : "bg-card"
              }`}
            >
              <Repeat className="h-4 w-4" aria-hidden="true" /> Ponavljaj
            </button>
          )}
        </div>

        {sleepOpen && (
          <div className="mt-4 rounded-3xl bg-card p-4 shadow-sm" role="group" aria-label="Časovnik za spanje">
            <p className="text-xs text-muted-foreground">Predvajanje se bo nežno utišalo in ustavilo.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SLEEP_MINUTES.map((m) => (
                <SleepChip key={m} active={p.sleep === m} onClick={() => pickSleep(m)}>
                  {m} min
                </SleepChip>
              ))}
              <SleepChip active={p.sleep === "end"} onClick={() => pickSleep("end")}>
                Konec posnetka
              </SleepChip>
              {p.sleep != null && (
                <SleepChip active={false} onClick={() => pickSleep(null)}>
                  Izklopi
                </SleepChip>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SleepChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-11 rounded-full px-4 text-sm font-semibold ${
        active ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

/** Preprost video pogled. Povezavo izda strežnik z istim preverjanjem dostopa. */
export function VideoView() {
  const { video, closeVideo, videoEnded, refreshVideo } = usePlayer();

  useEffect(() => {
    if (!video) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeVideo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [video, closeVideo]);

  if (!video) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Video: ${video.item.title}`}
      className="fixed inset-0 z-50 flex flex-col bg-night-deep text-cream"
    >
      <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-[max(1rem,env(safe-area-inset-top))]">
        <h2 className="min-w-0 truncate font-display text-lg font-bold">{video.item.title}</h2>
        <button
          type="button"
          onClick={closeVideo}
          aria-label="Zapri video"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="grid min-h-0 flex-1 place-items-center px-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <video
          key={video.item.id}
          src={video.url}
          controls
          autoPlay
          playsInline
          preload="metadata"
          onEnded={videoEnded}
          onError={refreshVideo}
          className="max-h-full w-full max-w-3xl rounded-2xl bg-black"
        />
      </div>
    </div>
  );
}
