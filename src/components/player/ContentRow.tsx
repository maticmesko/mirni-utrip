import { Lock, Pause, Play, Video } from "lucide-react";
import { usePlayer } from "./PlayerProvider";
import { categoryLabel, hasRecording, isVideo, type ContentItem } from "@/lib/content";

/** Vrstica vsebine v seznamih. Dotik: predvajanje, paywall ali obvestilo, da posnetka še ni. */
export function ContentRow({ item, fallbackImage }: { item: ContentItem; fallbackImage?: string }) {
  const { open, canAccess, accessReady, track, status, thumbs } = usePlayer();
  const locked = accessReady && !canAccess(item);
  const available = hasRecording(item);
  const active = track?.id === item.id;
  const playing = active && (status === "playing" || status === "loading");
  const img = thumbs[item.id] ?? fallbackImage;

  return (
    <button
      type="button"
      onClick={() => open(item)}
      aria-label={
        locked
          ? `${item.title} – Premium vsebina`
          : available
            ? `Predvajaj: ${item.title}`
            : `${item.title} – posnetek še ni na voljo`
      }
      className={`card-anim flex w-full items-center gap-4 rounded-2xl bg-card p-3 text-left shadow-sm ${
        active ? "ring-2 ring-primary" : ""
      }`}
    >
      <div className="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-primary/80 to-sage text-primary-foreground">
        {img && <img src={img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
        {locked ? (
          <span className="relative grid h-8 w-8 place-items-center rounded-full bg-night-deep/60 text-gold">
            <Lock className="h-4 w-4" aria-hidden="true" />
          </span>
        ) : available ? (
          <span className="relative grid h-8 w-8 place-items-center rounded-full bg-night-deep/40 text-white">
            {playing ? (
              <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
            ) : isVideo(item) ? (
              <Video className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            )}
          </span>
        ) : null}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
          {categoryLabel(item.category)} · {item.duration_minutes} min
        </p>
        <h4 className="mt-0.5 truncate font-display text-base font-bold">{item.title}</h4>
        {!available && !locked ? (
          <p className="mt-0.5 text-xs font-medium text-muted-foreground">Posnetek še ni na voljo</p>
        ) : (
          item.description && (
            <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{item.description}</p>
          )
        )}
      </div>
      {locked && (
        <span className="shrink-0 rounded-full bg-gold-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-night-deep">
          Premium
        </span>
      )}
    </button>
  );
}
