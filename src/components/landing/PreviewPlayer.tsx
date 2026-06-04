import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

// 30-sec ambient sample (royalty-free placeholder). Replaced later with real CARIFY samples.
const SAMPLE_URL =
  "https://cdn.pixabay.com/download/audio/2022/03/24/audio_d0c6ff1bab.mp3?filename=relaxing-mountains-rivers-streams-running-water-18178.mp3";

export function PreviewPlayer({ title, duration }: { title: string; duration: string }) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const ref = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    const onTime = () => {
      if (a.duration) setProgress((a.currentTime / a.duration) * 100);
    };
    const onEnd = () => {
      setPlaying(false);
      setProgress(0);
    };
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("ended", onEnd);
    return () => {
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("ended", onEnd);
    };
  }, []);

  const toggle = () => {
    const a = ref.current;
    if (!a) return;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  return (
    <div className="rounded-2xl bg-white/95 p-3 backdrop-blur dark:bg-white/90">
      <audio ref={ref} src={SAMPLE_URL} preload="none" />
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Ustavi predvajanje" : "Predvajaj 30-sekundni preview"}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-foreground text-background transition-transform hover:scale-105"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-foreground">{title}</p>
          <div className="mt-1 h-1.5 rounded-full bg-foreground/10">
            <div
              className="h-1.5 rounded-full bg-foreground/70 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <span className="text-[10px] font-semibold text-foreground/70">{duration}</span>
      </div>
      <p className="mt-2 text-center text-[10px] font-medium uppercase tracking-wider text-foreground/50">
        30 sec preview
      </p>
    </div>
  );
}

export function BreathingPreview() {
  const [running, setRunning] = useState(false);
  return (
    <div className="rounded-2xl bg-white/95 p-4 backdrop-blur dark:bg-white/90">
      <div className="grid place-items-center py-2">
        <div
          className={`grid place-items-center rounded-full bg-primary/15 transition-all duration-[4000ms] ease-in-out ${
            running ? "h-32 w-32" : "h-16 w-16"
          }`}
        >
          <div
            className={`grid place-items-center rounded-full bg-primary/30 transition-all duration-[4000ms] ease-in-out ${
              running ? "h-20 w-20" : "h-10 w-10"
            }`}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-foreground">
              {running ? "Vdihni" : "Start"}
            </span>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setRunning((v) => !v)}
        className="mt-2 w-full rounded-full bg-foreground py-2 text-xs font-semibold text-background"
      >
        {running ? "Ustavi vajo" : "Poskusi dihalno vajo"}
      </button>
      <p className="mt-2 text-center text-[10px] font-medium uppercase tracking-wider text-foreground/50">
        Box dihanje 4 · 4
      </p>
    </div>
  );
}
