import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getMediaUrl, getThumbnailUrls } from "@/lib/media.functions";
import { canAccessContent } from "@/lib/access";
import { useAccess } from "./use-access";
import { categoryLabel, hasRecording, isSound, isVideo, type ContentItem } from "@/lib/content";

export type SleepMode = number | "end" | null;
export type PlayerStatus = "idle" | "loading" | "playing" | "paused" | "error";

const FADE_SECONDS = 10;
const UNAVAILABLE = "Posnetek še ni na voljo";

// Tišina (0,05 s), s katero ob prvem dotiku odklenemo <audio> na telefonih. Ni vsebina.
const SILENCE =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";

type PlayerState = {
  track: ContentItem | null;
  status: PlayerStatus;
  expanded: boolean;
  loop: boolean;
  sleep: SleepMode;
  video: { item: ContentItem; url: string } | null;
  thumbs: Record<string, string>;
  accessReady: boolean;
  canAccess: (item: ContentItem) => boolean;
  /** Dotik vsebine: paywall, obvestilo ali predvajanje. */
  open: (item: ContentItem) => void;
  toggle: () => void;
  seek: (seconds: number) => void;
  skip: (delta: number) => void;
  setSleep: (mode: SleepMode) => void;
  toggleLoop: () => void;
  setExpanded: (v: boolean) => void;
  close: () => void;
  closeVideo: () => void;
  videoEnded: () => void;
  refreshVideo: () => void;
  videoPlaying: () => void;
};

type PlayerTime = { time: number; duration: number; sleepRemaining: number | null };

const PlayerContext = createContext<PlayerState | null>(null);
const TimeContext = createContext<PlayerTime>({ time: 0, duration: 0, sleepRemaining: null });

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer mora biti znotraj PlayerProvider");
  return ctx;
}
export function usePlayerTime() {
  return useContext(TimeContext);
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const fetchMediaUrl = useServerFn(getMediaUrl);
  const fetchThumbs = useServerFn(getThumbnailUrls);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const unlockedRef = useRef(false);
  const trackRef = useRef<ContentItem | null>(null);
  const expiresAtRef = useRef(0);
  const completedRef = useRef(false);
  const lastTimeRef = useRef(0);
  const retryRef = useRef(0);
  const requestRef = useRef(0);
  const sleepRef = useRef<SleepMode>(null);
  const sleepEndsAtRef = useRef<number | null>(null);
  const videoRetryRef = useRef(0);
  const fetchingRef = useRef(false);

  const [track, setTrack] = useState<ContentItem | null>(null);
  const [status, setStatus] = useState<PlayerStatus>("idle");
  const [expanded, setExpanded] = useState(false);
  const [loop, setLoop] = useState(false);
  const [sleep, setSleepState] = useState<SleepMode>(null);
  const [video, setVideo] = useState<{ item: ContentItem; url: string } | null>(null);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [sleepRemaining, setSleepRemaining] = useState<number | null>(null);

  // --- dostop (naročnina + vloga) ---
  const access = useAccess();
  const accessData = access.data;
  const canAccess = useCallback(
    (item: ContentItem) => canAccessContent(item, accessData?.sub, accessData?.isAdmin ?? false),
    [accessData],
  );

  const thumbsQuery = useQuery({
    queryKey: ["content-thumbs"],
    queryFn: () => fetchThumbs(),
    staleTime: 12 * 60 * 60 * 1000,
  });
  const thumbs = thumbsQuery.data ?? EMPTY;
  const thumbsRef = useRef(thumbs);
  thumbsRef.current = thumbs;

  // --- pomožne funkcije ---
  const clearSleep = useCallback(() => {
    sleepRef.current = null;
    sleepEndsAtRef.current = null;
    setSleepState(null);
    setSleepRemaining(null);
    const a = audioRef.current;
    if (a) a.volume = 1;
  }, []);

  const recordCompletion = useCallback(async (contentId: string) => {
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user.id;
    if (!userId) return;
    const { error } = await supabase
      .from("completed_sessions")
      .insert({ user_id: userId, content_id: contentId });
    if (error) console.error("completed_sessions insert", error);
  }, []);

  const markCompleted = useCallback(() => {
    const t = trackRef.current;
    if (!t || completedRef.current) return;
    completedRef.current = true;
    void recordCompletion(t.id);
  }, [recordCompletion]);

  /** Pridobi (ali obnovi) podpisano povezavo in nadaljuje od danega časa. */
  const loadAndPlay = useCallback(
    async (item: ContentItem, startAt: number) => {
      const a = audioRef.current;
      if (!a) return;
      const req = ++requestRef.current;
      setStatus("loading");
      fetchingRef.current = true;
      let res;
      try {
        res = await fetchMediaUrl({ data: { contentId: item.id, izvedba: item.izvedba } });
      } catch (e) {
        console.error("getMediaUrl", e);
        res = { ok: false as const, reason: "error" as const };
      }
      if (req !== requestRef.current) return; // medtem je bil izbran drug posnetek
      fetchingRef.current = false;
      if (!res) res = { ok: false as const, reason: "error" as const };
      if (!res.ok) {
        if (res.reason === "error") {
          // Ostane v predvajalniku, da lahko uporabnik poskusi znova.
          setStatus("error");
          toast.error("Posnetka ni bilo mogoče naložiti. Poskusi znova.");
          return;
        }
        // Brez posnetka ali brez dostopa: predvajalnika ne prikažemo.
        trackRef.current = null;
        setTrack(null);
        setStatus("idle");
        setExpanded(false);
        if (res.reason === "premium") void navigate({ to: "/app/$", params: { _splat: "paywall" } });
        else toast.info(UNAVAILABLE);
        return;
      }
      expiresAtRef.current = res.expiresAt;
      a.src = res.url;
      a.loop = loopWanted(sleepRef.current, loopRef.current);
      if (startAt > 0) {
        const onMeta = () => {
          a.currentTime = startAt;
        };
        a.addEventListener("loadedmetadata", onMeta, { once: true });
      }
      try {
        await a.play();
      } catch (e) {
        // Brskalnik je blokiral samodejni začetek: uporabnik pritisne Predvajaj.
        if (req === requestRef.current && (e as Error)?.name !== "AbortError") setStatus("paused");
      }
    },
    [fetchMediaUrl, navigate],
  );

  const loopRef = useRef(false);
  loopRef.current = loop;

  const open = useCallback(
    (item: ContentItem) => {
      if (!canAccess(item)) {
        void navigate({ to: "/app/$", params: { _splat: "paywall" } });
        return;
      }
      if (!hasRecording(item)) {
        toast.info(UNAVAILABLE);
        return;
      }
      const a = audioRef.current;

      if (isVideo(item)) {
        a?.pause();
        videoRetryRef.current = 0;
        void (async () => {
          let res;
          try {
            res = await fetchMediaUrl({ data: { contentId: item.id, izvedba: item.izvedba } });
          } catch {
            res = { ok: false as const, reason: "error" as const };
          }
          if (res.ok) setVideo({ item, url: res.url });
          else if (res.reason === "premium") void navigate({ to: "/app/$", params: { _splat: "paywall" } });
          else if (res.reason === "error") toast.error("Posnetka ni bilo mogoče naložiti. Poskusi znova.");
          else toast.info(UNAVAILABLE);
        })();
        return;
      }

      if (!a) return;
      if (trackRef.current?.id === item.id && trackRef.current.izvedba === item.izvedba && a.src && !a.ended) {
        setExpanded(true);
        if (a.paused) void a.play().catch(() => undefined);
        return;
      }
      // Na telefonih mora prvi play() priti neposredno iz dotika.
      if (!unlockedRef.current) {
        unlockedRef.current = true;
        a.src = SILENCE;
        void a.play().catch(() => undefined);
      }
      clearSleep();
      trackRef.current = item;
      completedRef.current = false;
      lastTimeRef.current = 0;
      retryRef.current = 0;
      const wantsLoop = isSound(item);
      loopRef.current = wantsLoop;
      setLoop(wantsLoop);
      setTrack(item);
      setTime(0);
      setDuration(0);
      void loadAndPlay(item, 0);
    },
    [canAccess, clearSleep, fetchMediaUrl, loadAndPlay, navigate],
  );

  const toggle = useCallback(() => {
    const a = audioRef.current;
    const t = trackRef.current;
    if (!a || !t || fetchingRef.current) return;
    if (!a.paused) {
      a.pause();
      return;
    }
    const restart = a.ended;
    if (restart) {
      completedRef.current = false; // novo predvajanje
      lastTimeRef.current = 0;
    }
    // Povezava je potekla med pavzo: obnovi jo in nadaljuj na istem mestu.
    if (!a.src || a.src === SILENCE || Date.now() > expiresAtRef.current - 60_000) {
      void loadAndPlay(t, restart ? 0 : a.currentTime);
      return;
    }
    if (restart) a.currentTime = 0;
    a.loop = loopWanted(sleepRef.current, loopRef.current);
    void a.play().catch(() => setStatus("paused"));
  }, [loadAndPlay]);

  const seek = useCallback((seconds: number) => {
    const a = audioRef.current;
    if (!a || !Number.isFinite(a.duration)) return;
    const next = Math.min(Math.max(0, seconds), a.duration);
    lastTimeRef.current = next; // previjanje ni zaključek posnetka
    a.currentTime = next;
    setTime(next);
  }, []);

  const skip = useCallback(
    (delta: number) => {
      const a = audioRef.current;
      if (a) seek(a.currentTime + delta);
    },
    [seek],
  );

  const setSleep = useCallback((mode: SleepMode) => {
    const a = audioRef.current;
    sleepRef.current = mode;
    setSleepState(mode);
    if (a) {
      a.volume = 1;
      a.loop = loopWanted(mode, loopRef.current);
    }
    if (typeof mode === "number") {
      sleepEndsAtRef.current = Date.now() + mode * 60_000;
      setSleepRemaining(mode * 60);
    } else {
      sleepEndsAtRef.current = null;
      setSleepRemaining(null);
    }
  }, []);

  const toggleLoop = useCallback(() => {
    const next = !loopRef.current;
    loopRef.current = next;
    setLoop(next);
    const a = audioRef.current;
    if (a) a.loop = loopWanted(sleepRef.current, next);
  }, []);

  const close = useCallback(() => {
    requestRef.current++;
    fetchingRef.current = false;
    const a = audioRef.current;
    if (a) {
      a.pause();
      a.removeAttribute("src");
      a.load();
      a.volume = 1;
    }
    trackRef.current = null;
    sleepRef.current = null;
    sleepEndsAtRef.current = null;
    setSleepState(null);
    setSleepRemaining(null);
    setTrack(null);
    setStatus("idle");
    setExpanded(false);
    setTime(0);
    setDuration(0);
    if (typeof navigator !== "undefined" && "mediaSession" in navigator) {
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = "none";
    }
  }, []);

  // --- dogodki <audio> ---
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const real = () => !!trackRef.current && a.src !== SILENCE && !!a.src;

    const onPlay = () => real() && setStatus("playing");
    const onPause = () => real() && !a.ended && !fetchingRef.current && setStatus("paused");
    const onWaiting = () => real() && setStatus("loading");
    const onPlaying = () => {
      if (!real()) return;
      retryRef.current = 0;
      setStatus("playing");
    };
    const onDuration = () => real() && setDuration(Number.isFinite(a.duration) ? a.duration : 0);
    const onTime = () => {
      if (!real()) return;
      const t = a.currentTime;
      const d = a.duration;
      // Pri ponavljanju ni dogodka "ended": zaključek zaznamo ob skoku na začetek.
      if (a.loop && Number.isFinite(d) && lastTimeRef.current > d - 1.5 && t < 1) markCompleted();
      lastTimeRef.current = t;
      setTime(t);
      // Časovnik "konec posnetka": zadnje sekunde mehko utišamo.
      if (sleepRef.current === "end" && Number.isFinite(d)) {
        const left = d - t;
        a.volume = left < FADE_SECONDS ? Math.max(0, Math.min(1, left / FADE_SECONDS)) : 1;
      }
    };
    const onEnded = () => {
      if (!real()) return;
      markCompleted();
      setStatus("paused");
      if (sleepRef.current === "end") {
        // Ponavljanje se znova vklopi šele ob naslednjem pritisku na Predvajaj.
        sleepRef.current = null;
        setSleepState(null);
      }
      a.volume = 1;
    };
    const onError = () => {
      const t = trackRef.current;
      if (!t || !real()) return;
      // Najpogostejši vzrok je potekla povezava: obnovi jo in nadaljuj.
      if (retryRef.current < 2) {
        retryRef.current++;
        void loadAndPlay(t, lastTimeRef.current);
      } else {
        setStatus("error");
        toast.error("Posnetka ni bilo mogoče predvajati. Poskusi znova.");
      }
    };

    a.addEventListener("play", onPlay);
    a.addEventListener("pause", onPause);
    a.addEventListener("waiting", onWaiting);
    a.addEventListener("playing", onPlaying);
    a.addEventListener("durationchange", onDuration);
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("ended", onEnded);
    a.addEventListener("error", onError);
    return () => {
      a.removeEventListener("play", onPlay);
      a.removeEventListener("pause", onPause);
      a.removeEventListener("waiting", onWaiting);
      a.removeEventListener("playing", onPlaying);
      a.removeEventListener("durationchange", onDuration);
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("ended", onEnded);
      a.removeEventListener("error", onError);
    };
  }, [loadAndPlay, markCompleted]);

  // --- časovnik za spanje (minute); med premorom stoji ---
  useEffect(() => {
    if (typeof sleep !== "number") return;
    let prej = Date.now();
    const korak = () => {
      const a = audioRef.current;
      const zdaj = Date.now();
      if (a?.paused && sleepEndsAtRef.current != null) sleepEndsAtRef.current += zdaj - prej;
      prej = zdaj;
      const endsAt = sleepEndsAtRef.current;
      if (!a || endsAt == null) return;
      const left = (endsAt - Date.now()) / 1000;
      if (left <= 0) {
        a.pause();
        a.volume = 1;
        markCompleted();
        sleepRef.current = null;
        sleepEndsAtRef.current = null;
        setSleepState(null);
        setSleepRemaining(null);
        return;
      }
      a.volume = left < FADE_SECONDS ? Math.max(0, left / FADE_SECONDS) : 1;
      setSleepRemaining(Math.ceil(left));
    };
    const id = window.setInterval(korak, 250);
    // Na zaklenjenem telefonu časovniki zastanejo, dogodki zvoka pa tečejo naprej.
    const zvok = audioRef.current;
    zvok?.addEventListener("timeupdate", korak);
    return () => {
      window.clearInterval(id);
      zvok?.removeEventListener("timeupdate", korak);
    };
  }, [sleep, markCompleted]);

  // --- Media Session (zaklenjen zaslon) ---
  const artwork = track ? thumbs[track.id] : undefined;
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator) || !track) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: "Carify",
      album: categoryLabel(track.category),
      ...(artwork ? { artwork: [{ src: artwork, sizes: "512x512" }] } : {}),
    });
  }, [track, artwork]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;
    const set = (action: MediaSessionAction, handler: MediaSessionActionHandler | null) => {
      try {
        ms.setActionHandler(action, handler);
      } catch {
        /* brskalnik te kontrole ne podpira */
      }
    };
    set("play", () => toggleRef.current("play"));
    set("pause", () => toggleRef.current("pause"));
    set("stop", () => audioRef.current?.pause());
    set("seekbackward", (d) => skip(-(d.seekOffset ?? 15)));
    set("seekforward", (d) => skip(d.seekOffset ?? 15));
    set("seekto", (d) => {
      if (typeof d.seekTime === "number") seek(d.seekTime);
    });
    return () => {
      (["play", "pause", "stop", "seekbackward", "seekforward", "seekto"] as const).forEach((x) =>
        set(x, null),
      );
    };
  }, [seek, skip]);

  const toggleRef = useRef<(want: "play" | "pause") => void>(() => undefined);
  toggleRef.current = (want) => {
    const a = audioRef.current;
    if (!a) return;
    if ((want === "play") === a.paused) toggle();
  };

  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator) || !track) return;
    navigator.mediaSession.playbackState = status === "playing" || status === "loading" ? "playing" : "paused";
  }, [status, track]);

  const positionSecond = Math.floor(time);
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    const a = audioRef.current;
    if (!a || !track || !duration) return;
    try {
      navigator.mediaSession.setPositionState({
        duration,
        playbackRate: a.playbackRate || 1,
        position: Math.min(a.currentTime, duration),
      });
    } catch {
      /* ni podprto */
    }
  }, [positionSecond, duration, track]);

  // --- video ---
  const closeVideo = useCallback(() => setVideo(null), []);
  const videoEnded = useCallback(() => {
    if (video) void recordCompletion(video.item.id);
  }, [video, recordCompletion]);
  const refreshVideo = useCallback(() => {
    if (!video || videoRetryRef.current >= 2) return;
    videoRetryRef.current++;
    const item = video.item;
    void fetchMediaUrl({ data: { contentId: item.id, izvedba: item.izvedba } })
      .then((res) => {
        if (res.ok) setVideo((v) => (v && v.item.id === item.id ? { item, url: res.url } : v));
      })
      .catch(() => undefined);
  }, [video, fetchMediaUrl]);
  const videoPlaying = useCallback(() => {
    videoRetryRef.current = 0;
  }, []);

  const state = useMemo<PlayerState>(
    () => ({
      track,
      status,
      expanded,
      loop,
      sleep,
      video,
      thumbs,
      accessReady: !access.isLoading,
      canAccess,
      open,
      toggle,
      seek,
      skip,
      setSleep,
      toggleLoop,
      setExpanded,
      close,
      closeVideo,
      videoEnded,
      refreshVideo,
      videoPlaying,
    }),
    [track, status, expanded, loop, sleep, video, thumbs, access.isLoading, canAccess, open, toggle, seek, skip, setSleep, toggleLoop, close, closeVideo, videoEnded, refreshVideo, videoPlaying],
  );
  const timeState = useMemo(() => ({ time, duration, sleepRemaining }), [time, duration, sleepRemaining]);

  return (
    <PlayerContext.Provider value={state}>
      <TimeContext.Provider value={timeState}>
        {children}
        {/* En sam <audio> element za celotno aplikacijo. */}
        <audio ref={audioRef} preload="auto" className="hidden" data-testid="global-audio" />
      </TimeContext.Provider>
    </PlayerContext.Provider>
  );
}

const EMPTY: Record<string, string> = {};

/** Časovnik "konec posnetka" začasno izklopi ponavljanje, da se posnetek res konča. */
function loopWanted(sleep: SleepMode, loop: boolean) {
  return loop && sleep !== "end";
}
