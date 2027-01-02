import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { usePlayer } from "./PlayerProvider";

/** Preprost video pogled. Povezavo izda strežnik z istim preverjanjem dostopa. */
export function VideoView() {
  const { video, closeVideo, videoEnded, refreshVideo, videoPlaying } = usePlayer();
  // Ko povezava poteče in jo zamenjamo, se video nadaljuje tam, kjer je bil.
  const mesto = useRef({ id: "", t: 0 });

  useEffect(() => {
    if (!video) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeVideo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [video, closeVideo]);

  // Po zaprtju se naslednji ogled začne od začetka.
  useEffect(() => {
    if (!video) mesto.current = { id: "", t: 0 };
  }, [video]);

  if (!video) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Video: ${video.item.title}`}
      className="fixed inset-0 z-50 flex flex-col bg-[#07130D] text-white"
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
          onPlaying={videoPlaying}
          onTimeUpdate={(e) => {
            if (e.currentTarget.currentTime > 0) mesto.current = { id: video.item.id, t: e.currentTarget.currentTime };
          }}
          onLoadedMetadata={(e) => {
            if (mesto.current.id === video.item.id) e.currentTarget.currentTime = mesto.current.t;
          }}
          className="max-h-full w-full max-w-3xl rounded-2xl bg-black"
        />
      </div>
    </div>
  );
}
