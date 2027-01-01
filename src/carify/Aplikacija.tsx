import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ChangeEvent, type ReactNode } from "react";
import { Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { hasActivePremium } from "@/lib/access";
import { captureLead } from "@/lib/leads.functions";
import { vprasajCaro } from "@/lib/cara.functions";
import { useContentItems } from "@/components/player/use-content";
import { usePlayer, usePlayerTime, type SleepMode } from "@/components/player/PlayerProvider";
import { normalizeCategory } from "@/lib/content";
import { Ogrodje, useSirina, type Prizor } from "./Ogrodje";
import { Ocena, Soglasje } from "./Okna";
import { SirokaMreza } from "./pogledi/SirokaMreza";
import * as Z from "./pogledi/Zasloni";
import { BARVE, CUSTVA, POMOC } from "./custva";
import { useDihanje, V478, type Vzorec } from "./dihanje";
import {
  baza, CRTA, delDneva, jeDihanje, jePripravljena, jeStiska, jeZapis, KREM, kvadrant, KVADRANTI, lik, min, opisVrstice, pil, pocisti, podnaslov,
  POTREBE, potrebe, PRAZNI, PREDVAJAJ, preberi, PREMOR, razvrsti, SKUPINE, slicica, TINTA, veliko, type Cas, type Odgovori, type Vsebina,
} from "./podatki";

type Zaslon = "danes" | "knjiznica" | "pregled" | "custva" | "zapis" | "jaz" | "paketi" | "dihanje" | "cara";
const POTI: Record<Zaslon, string> = {
  danes: "/app", knjiznica: "/app/library", pregled: "/app/journal", custva: "/app/journal/new", zapis: "/app/journal/entry",
  jaz: "/app/profile", paketi: "/app/paywall", dihanje: "/app/breathe", cara: "/app/cara",
};
type Zapis = { id: string; tabela: "mood_checkins" | "journal_entries"; e: number; a: number; b: number; z: string; d: Date };
type Sporocilo = { me?: boolean; t?: string; vaja?: string; sos?: boolean; pise?: boolean };
type Profil = {
  full_name: string | null; onboarding_answers: Odgovori | null; journal_consent_at: string | null; ai_consent_at: string | null;
};

const POZDRAV: Sporocilo = { t: "Živijo. Kako si danes?" };
const HITRO = ["Ne morem zaspati", "V glavi mi kar brni", "Danes je bilo lepo"];

const Pogled = createContext<ReactNode>(null);
/** Vsebina trenutne podstrani. Stanje živi v postavitvi /app, da se zvok, ozadje in pogovor ne prekinejo. */
export const Podstran = () => useContext(Pogled);

export function Aplikacija() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const pot = useLocation({ select: (l) => l.pathname.replace(/\/+$/, "") });
  const zaslon = ((Object.entries(POTI).find(([, p]) => p === pot)?.[0] ?? "danes") as Zaslon);
  const pojdi = useCallback((z: Zaslon) => void navigate({ to: POTI[z] }), [navigate]);
  const na = (z: Zaslon) => () => pojdi(z);

  const p = usePlayer();
  const cas = usePlayerTime();
  const vsebine = useContentItems();
  const vse = (vsebine.data ?? []) as Vsebina[];
  const siroko = useSirina(1100);

  // ---------- uporabnik
  const jaz = useQuery({
    queryKey: ["cf-profil"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const id = u.user?.id ?? "";
      const [{ data: pr }, { data: sub }, { data: admin }] = await Promise.all([
        baza.from("profiles").select("full_name, onboarding_answers, journal_consent_at, ai_consent_at").eq("user_id", id).maybeSingle(),
        supabase.from("subscriptions").select("plan_type, status, expires_at").eq("user_id", id).maybeSingle(),
        supabase.rpc("has_role", { _user_id: id, _role: "admin" }),
      ]);
      const profil = (pr ?? {}) as Profil;
      // Odgovori iz ankete, ki je bila izpolnjena pred registracijo.
      const meta = u.user?.user_metadata?.onboarding as { odgovori?: Odgovori } | undefined;
      const novi = preberi().odgovori ?? (profil.onboarding_answers ? undefined : meta?.odgovori);
      if (id && novi) {
        const { error } = await baza.from("profiles").update({
          onboarding_answers: novi, primary_goal: POTREBE[novi.n], onboarding_completed: true, onboarding_completed_at: new Date().toISOString(),
        }).eq("user_id", id);
        if (!error) {
          profil.onboarding_answers = novi;
          pocisti();
        }
      }
      return { id, email: u.user?.email ?? "", profil, sub, admin: admin === true };
    },
    staleTime: 60_000,
  });
  const id = jaz.data?.id ?? "";
  const odg = jaz.data?.profil.onboarding_answers ?? PRAZNI;
  const placnik = hasActivePremium(jaz.data?.sub);
  const premium = placnik || jaz.data?.admin === true;
  const ime = (jaz.data?.profil.full_name ?? "").trim().split(" ")[0] ?? "";

  const priljubljene = useQuery({
    queryKey: ["cf-priljubljene", id], enabled: !!id,
    queryFn: async () => ((await supabase.from("favorites").select("content_id").eq("user_id", id)).data ?? []).map((x) => x.content_id),
  });
  const opravljene = useQuery({
    queryKey: ["cf-opravljene", id], enabled: !!id,
    queryFn: async () => {
      const od = new Date();
      od.setHours(0, 0, 0, 0);
      od.setDate(od.getDate() - ((od.getDay() + 6) % 7));
      const { data } = await supabase.from("completed_sessions").select("completed_at").eq("user_id", id).gte("completed_at", od.toISOString());
      return new Set((data ?? []).map((x) => (new Date(x.completed_at).getDay() + 6) % 7));
    },
  });
  const dnevnik = useQuery({
    queryKey: ["cf-dnevnik", id], enabled: !!id,
    queryFn: async (): Promise<Zapis[]> => {
      const [m, j] = await Promise.all([
        baza.from("mood_checkins").select("id, mood, control, support, note, created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(200),
        supabase.from("journal_entries").select("id, content, created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(50),
      ]);
      if (m.error) throw m.error;
      const a: Zapis[] = (m.data ?? []).map((x: { id: string; mood: string; control: number | null; support: number | null; note: string | null; created_at: string }) => ({
        id: x.id, tabela: "mood_checkins", e: CUSTVA.findIndex((c) => c[0] === x.mood), a: x.control ?? 5, b: x.support ?? 5, z: x.note ?? "", d: new Date(x.created_at),
      }));
      const b: Zapis[] = (j.data ?? []).map((x) => ({ id: x.id, tabela: "journal_entries", e: -1, a: 5, b: 5, z: x.content ?? "", d: new Date(x.created_at) }));
      return [...a, ...b].sort((x, y) => y.d.getTime() - x.d.getTime());
    },
  });

  // ---------- stanje zaslonov
  const [iskano, setIskano] = useState<number | null>(null);
  const f = iskano ?? odg.n;
  const [kat, setKat] = useState(0);
  const [isk, setIsk] = useState("");
  const [e, setE] = useState(-1);
  const [nadMisko, setNadMisko] = useState(-1);
  const [kv, setKv] = useState(3);
  const [nad, setNad] = useState(5);
  const [pod, setPod] = useState(5);
  const [zap, setZap] = useState("");
  const [shranjujem, setShranjujem] = useState(false);
  const [paket, setPaket] = useState(0);
  const [vaja, setVaja] = useState<Vsebina | null>(null);
  const [okno, setOkno] = useState<null | "dnevnik" | "cara" | "ocena">(null);
  const [cara, setCara] = useState<Sporocilo[]>([POZDRAV]);
  const [vnos, setVnos] = useState("");
  const [vsiZapisi, setVsiZapisi] = useState(5);

  const ura: Cas = delDneva();
  const odpri = (i: Vsebina) => {
    if (!p.canAccess(i)) return pojdi("paketi");
    if (jeDihanje(i)) {
      setVaja(i);
      return pojdi("dihanje");
    }
    if (jeZapis(i)) {
      setE(-1);
      return pojdi("custva");
    }
    if (!jePripravljena(i)) return void toast("Ta posnetek še pripravljamo.");
    p.open(i);
    if (i.media_type !== "video") p.setExpanded(true);
  };
  const vrstica = (i: Vsebina, j: number) => {
    const lock = !p.canAccess(i);
    const img = slicica(i, p.thumbs);
    return {
      kljuc: i.id, t: i.title, m: opisVrstice(i), img, zn: !img, lock, free: !lock, a: lock ? "Premium" : jePripravljena(i) ? "Predvajaj" : "Kmalu",
      bt: j ? CRTA : "0", go: () => odpri(i),
    };
  };

  // ---------- dihanje
  const vajaD = vaja ?? vse.find((i) => jeDihanje(i) && p.canAccess(i)) ?? null;
  const vz = vajaD?.breath_pattern;
  const vzorec: Vzorec = vz && vz.length >= 3 ? [vz[0]!, vz[1]!, vz[2]!, vz[3] ?? 0] : V478;
  const krog = vzorec.reduce((a, b) => a + b, 0);
  const krogi = Math.max(1, Math.round(((vajaD?.duration_minutes ?? 4) * 60) / krog));
  const br = useDihanje({
    vzorec, krogi, naslov: vajaD?.title ?? "Dihanje 4-7-8", opis: "Ko se trikotnik razpre, vdihni.",
    mirno: `Trajanje: ${vajaD?.duration_minutes ?? 4} min.`,
    onKonec: () => {
      if (vajaD && id) {
        void supabase.from("completed_sessions").insert({ user_id: id, content_id: vajaD.id }).then(() => qc.invalidateQueries({ queryKey: ["cf-opravljene"] }));
      }
      toast.success("Vaja je opravljena. Kako se počutiš?");
      setE(-1);
      pojdi("custva");
    },
  });
  const ustavi = br.ustavi;
  useEffect(() => {
    if (zaslon !== "dihanje") ustavi();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zaslon]);

  // ---------- mreža čustev: polje se vleče, krogi ob robu so malo manjši
  const mr = useRef<HTMLDivElement | null>(null);
  const vl = useRef<{ x: number; y: number; l: number; t: number; m: boolean } | null>(null);
  const lupa = useCallback(() => {
    const el = mr.current;
    if (!el) return;
    const x0 = el.scrollLeft + el.clientWidth / 2 - 26;
    const y0 = el.scrollTop + el.clientHeight / 2 - 26;
    el.querySelectorAll<HTMLElement>("[data-krog]").forEach((n, i) => {
      const d = Math.hypot(((i % 10) + 0.5) * 92 - x0, ((Math.floor(i / 10) + 0.5) * 92 - y0) * 0.8) / 240;
      n.style.transform = `scale(${(1.04 - Math.min(0.2, 0.2 * d * d)).toFixed(3)})`;
    });
    setKv((y0 > 460 ? 2 : 0) + (x0 > 460 ? 1 : 0));
  }, []);
  const sredi = useCallback((r: number, c: number, mehko: boolean) => {
    const el = mr.current;
    if (!el) return;
    const miren = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: 26 + (c + 0.5) * 92 - el.clientWidth / 2, top: 26 + (r + 0.5) * 92 - el.clientHeight / 2, behavior: mehko && !miren ? "smooth" : "auto" });
  }, []);
  const mrRef = useCallback((el: HTMLDivElement | null) => {
    mr.current = el;
    if (!el) return;
    sredi(4.5, 4.5, false);
    lupa();
  }, [lupa, sredi]);

  const izbrano = nadMisko >= 0 ? nadMisko : e;
  const im = izbrano >= 0;
  const custva = {
    eT: im ? veliko(CUSTVA[izbrano]![0]) : "Kako se počutiš?",
    eD: im ? CUSTVA[izbrano]![1] : siroko ? "Desno so prijetna čustva, zgoraj tista z več energije." : "Podrsaj po mreži. Desno so prijetna čustva, zgoraj tista z več energije.",
    eB: im ? BARVE[izbrano] : "#FFFFFF", eO: e >= 0 ? 1 : 0.5,
    mr: CUSTVA.map((c, i) => {
      const on = e === i;
      const dolg = c[0].length;
      return {
        kljuc: c[0], on, t: c[0], b: BARVE[i], zi: on ? 2 : nadMisko === i ? 1 : 0, sc: on ? 1.14 : nadMisko === i ? 1.08 : 1,
        sh: on ? "0 0 0 3px #FFFFFF, 0 10px 26px rgba(0,0,0,.4)" : "0 0 0 0 rgba(255,255,255,0)",
        fs: siroko ? (dolg > 10 ? "13px" : dolg > 8 ? "13.5px" : "15px") : dolg > 10 ? "14px" : dolg > 8 ? "15px" : "16px",
        nad: () => setNadMisko(i),
        go: () => {
          if (vl.current?.m) return;
          setE(i);
          setNadMisko(-1);
          sredi(Math.floor(i / 10), i % 10, true);
        },
      };
    }),
    mrRef, mrPomik: lupa,
    mrDol: (x: PointerEvent) => {
      const el = mr.current;
      vl.current = x.pointerType === "mouse" && el ? { x: x.clientX, y: x.clientY, l: el.scrollLeft, t: el.scrollTop, m: false } : null;
    },
    mrVleci: (x: PointerEvent) => {
      const o = vl.current;
      const el = mr.current;
      if (!o || !el || !(x.buttons & 1)) return;
      const dx = x.clientX - o.x;
      const dy = x.clientY - o.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) o.m = true;
      if (o.m) {
        el.scrollLeft = o.l - dx;
        el.scrollTop = o.t - dy;
      }
    },
    mrGor: () => window.setTimeout(() => (vl.current = null), 60),
    kvad: KVADRANTI.map((k, i) => ({ t: k[0], b: k[1], on: kv === i, o: kv === i ? 1 : 0.8, w: kv === i ? 600 : 400, go: () => sredi(i > 1 ? 7 : 2, i % 2 ? 7 : 2, true) })),
    eNaprej: () => e >= 0 && pojdi("zapis"),
  };

  // ---------- zapis
  const predlog = useMemo(() => {
    if (e < 0) return null;
    const zelja = [nad < 5 ? 2 : 0, 3, pod < 5 ? 5 : 1, 5][kvadrant(e)]!;
    return razvrsti(vse.filter((i) => normalizeCategory(i.category) !== "zvoki"), zelja, ura, 0, p.canAccess)[0] ?? null;
  }, [e, nad, pod, vse, ura, p.canAccess]);
  const pomoc = e >= 0 && POMOC.includes(CUSTVA[e]![0]);
  const shrani = async (soglasje = !!jaz.data?.profil.journal_consent_at) => {
    if (e < 0 || !id || shranjujem) return;
    if (!soglasje) return setOkno("dnevnik");
    setShranjujem(true);
    const { error } = await baza.from("mood_checkins").insert({
      user_id: id, mood: CUSTVA[e]![0], energy: 9 - Math.floor(e / 10), pleasantness: e % 10, control: nad, support: pod, note: zap.trim() || null,
    });
    setShranjujem(false);
    if (error) return void toast.error("Zapisa ni bilo mogoče shraniti. Poskusi znova.");
    setE(-1);
    setNad(5);
    setPod(5);
    setZap("");
    await qc.invalidateQueries({ queryKey: ["cf-dnevnik"] });
    pojdi("pregled");
  };
  const privoli = async (kaj: "journal_consent_at" | "ai_consent_at") => {
    const { error } = await baza.from("profiles").update({ [kaj]: new Date().toISOString() }).eq("user_id", id);
    if (error) return void toast.error("Privolitve ni bilo mogoče shraniti. Poskusi znova.");
    await qc.invalidateQueries({ queryKey: ["cf-profil"] });
    setOkno(null);
    if (kaj === "journal_consent_at") void shrani(true);
  };
  const izbrisi = async (z: Zapis) => {
    if (!window.confirm("Izbrišem ta zapis? Tega ne bo mogoče razveljaviti.")) return;
    const { error } = await supabase.from(z.tabela).delete().eq("id", z.id).eq("user_id", id);
    if (error) return void toast.error("Zapisa ni bilo mogoče izbrisati.");
    void qc.invalidateQueries({ queryKey: ["cf-dnevnik"] });
  };

  // ---------- pregled
  const zapisi = dnevnik.data ?? [];
  const danes0 = new Date();
  danes0.setHours(0, 0, 0, 0);
  const dni = (d: Date) => Math.round((danes0.getTime() - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 86400000);
  const mesec = Array.from({ length: 28 }, (_, i) => zapisi.find((z) => z.e >= 0 && dni(z.d) === 27 - i)?.e ?? -1);
  const stej = [0, 0, 0, 0];
  mesec.forEach((x) => x >= 0 && stej[kvadrant(x)]!++);
  const kdaj = (d: Date) => {
    const u = `ob ${d.getHours()}.${String(d.getMinutes()).padStart(2, "0")}`;
    const n = dni(d);
    return n === 0 ? `Danes ${u}` : n === 1 ? `Včeraj ${u}` : d.toLocaleDateString("sl-SI", { day: "numeric", month: "long" });
  };
  const pregled = {
    pov: dnevnik.isError ? "Dnevnika ni bilo mogoče naložiti." : stej.some(Boolean) ? `V zadnjih 28 dneh je bilo največ ${["viharnih", "sončnih", "meglenih", "mirnih"][stej.indexOf(Math.max(...stej))]} dni.` : "Tu se bodo zbirali tvoji dnevi.",
    mes: mesec.map((x) => ({ b: x < 0 ? "transparent" : BARVE[x], r: x < 0 ? "1.5px solid rgba(255,255,255,.5)" : "0" })),
    imaZapise: zapisi.length > 0,
    zapisi: zapisi.slice(0, vsiZapisi).map((z, j) => ({
      kljuc: z.id, t: z.e >= 0 ? veliko(CUSTVA[z.e]![0]) : "Zapis", z: z.z || (z.e >= 0 ? CUSTVA[z.e]![1] : ""), d: kdaj(z.d), b: z.e >= 0 ? BARVE[z.e] : "rgba(255,255,255,.5)",
      po: z.e >= 0 ? lik((z.e % 10) / 9, 1 - Math.floor(z.e / 10) / 9, z.a / 10, z.b / 10, 46) : lik(0.3, 0.3, 0.3, 0.3, 46), bt: j ? CRTA : "0", brisi: () => void izbrisi(z),
    })),
  };

  // ---------- Cara
  const posljiCari = useServerFn(vprasajCaro);
  const caka = cara.some((m) => m.pise);
  const reci = async (besedilo: string) => {
    const t = besedilo.trim().slice(0, 1200);
    if (!t || caka) return;
    if (!jaz.data?.profil.ai_consent_at) return setOkno("cara");
    setVnos("");
    const doZdaj: Sporocilo[] = [...cara, { me: true, t }];
    if (jeStiska(t)) {
      setCara([...doZdaj, { t: "Žal mi je, da ti je tako težko. Hvala, da mi to poveš. Zdaj je pomembno, da govoriš s človekom. Ali razmišljaš o samomoru?" }, { sos: true }]);
      return;
    }
    setCara([...doZdaj, { pise: true }]);
    let o: Awaited<ReturnType<typeof vprasajCaro>>;
    try {
      o = await posljiCari({ data: { sporocila: doZdaj.filter((m) => m.t).slice(-16).map((m) => ({ role: m.me ? ("user" as const) : ("assistant" as const), content: m.t! })) } });
    } catch {
      o = { ok: false, razlog: "napaka" };
    }
    const odgovor: Sporocilo[] = o.ok
      ? [{ t: o.besedilo }, ...(o.vaja ? [{ vaja: o.vaja }] : []), ...(o.stiska ? [{ sos: true }] : [])]
      : [{ t: o.razlog === "meja" ? "Za danes sva dosegla mejo sporočil. Jutri lahko nadaljujeva." : o.razlog === "premium" ? "Pogovor z mano je del paketa Premium." : "Trenutno ne morem odgovoriti. Poskusi znova čez minuto." }];
    setCara([...doZdaj, ...odgovor]);
  };
  const pogovor = {
    spo: cara.map((m, i) => {
      const x = m.vaja ? vse.find((v) => v.id === m.vaja) : undefined;
      return {
        kljuc: i, t: m.t ?? "", k: x?.title ?? "", km: x ? opisVrstice(x) : "", sos: !!m.sos, pise: !!m.pise, go: () => x && odpri(x),
        al: m.me ? "flex-end" : "flex-start", b: m.me ? KREM : "rgba(255,255,255,.14)", f: m.me ? TINTA : "#FFFFFF", ro: m.me ? "24px 24px 6px 24px" : "24px 24px 24px 6px",
      };
    }).reverse(),
    inp: vnos, pisi: (x: ChangeEvent<HTMLInputElement>) => setVnos(x.target.value), tipka: (x: KeyboardEvent) => x.key === "Enter" && !x.nativeEvent.isComposing && void reci(vnos),
    poslji: () => void reci(vnos), brisi: () => setCara([POZDRAV]), hitro: HITRO.map((t) => ({ t, go: () => void reci(t) })), caka: false,
  };

  // ---------- predvajalnik
  const SPANJE: [SleepMode, string][] = [[null, "Brez časovnika"], ["end", "Ugasni po vaji"], [10, "Ugasni čez 10 minut"], [30, "Ugasni čez 30 minut"]];
  const sp = Math.max(0, SPANJE.findIndex((x) => x[0] === p.sleep));
  const tr = p.track as Vsebina | null;
  const shranjena = !!tr && (priljubljene.data ?? []).includes(tr.id);
  const vsecek = async () => {
    if (!tr || !id) return;
    const { error } = shranjena
      ? await supabase.from("favorites").delete().eq("user_id", id).eq("content_id", tr.id)
      : await supabase.from("favorites").insert({ user_id: id, content_id: tr.id });
    if (error) return void toast.error("Ni uspelo. Poskusi znova.");
    void qc.invalidateQueries({ queryKey: ["cf-priljubljene"] });
  };
  const predvajalnik = {
    go: { danes: () => p.setExpanded(false) },
    pT: tr?.title ?? "", pMax: Math.max(1, Math.floor(cas.duration)), t: Math.floor(cas.time), pc: cas.duration ? ((cas.time / cas.duration) * 100).toFixed(1) : "0",
    now: min(cas.time), left: cas.duration ? "−" + min(cas.duration - cas.time) : "–:–", seek: (x: ChangeEvent<HTMLInputElement>) => p.seek(Number(x.target.value)),
    back: () => p.skip(-15), fwd: () => p.skip(15), toggle: p.toggle, playLabel: p.status === "playing" ? "Premor" : "Predvajaj", pi: p.status === "playing" ? PREMOR : PREDVAJAJ,
    fav: shranjena, favT: shranjena ? "Shranjeno" : "Shrani", like: () => void vsecek(),
    timerT: typeof p.sleep === "number" && cas.sleepRemaining != null ? `Ugasne čez ${min(cas.sleepRemaining)}` : SPANJE[sp]![1], timer: () => p.setSleep(SPANJE[(sp + 1) % 4]![0]),
    koncaj: () => {
      p.close();
      setE(-1);
      void qc.invalidateQueries({ queryKey: ["cf-opravljene"] });
      pojdi("custva");
    },
  };

  // ---------- danes in knjižnica
  const red = razvrsti(vse, f, ura, odg.dl, p.canAccess);
  const prva = red.find((i) => jePripravljena(i) && p.canAccess(i)) ?? red[0];
  const ostale = red.filter((i) => i !== prva);
  const pozdrav = { zora: "Dobro jutro", dan: "Dober dan", vecer: "Dober večer", noc: "Lahko noč" }[ura];
  const zora = zaslon === "danes" && !p.expanded && (ura === "zora" || ura === "dan");
  const q = isk.trim().toLowerCase();
  const samoShranjene = kat === SKUPINE.length;
  const zadetki = red.filter((i) => (samoShranjene ? (priljubljene.data ?? []).includes(i.id) : !SKUPINE[kat]![1].length || SKUPINE[kat]![1].includes(normalizeCategory(i.category)))
    && (!q || [i.title, podnaslov(i), i.description, ...potrebe(i).map((x) => POTREBE[x])].join(" ").toLowerCase().includes(q)));
  const danes = {
    poz: ime ? `${pozdrav}, ${ime}.` : `${pozdrav}.`, pozB: zora ? TINTA : "#FFFFFF", dLogo: true, dan: zora, nidan: !zora,
    gT: prva?.title ?? (vsebine.isError ? "Vsebin ni bilo mogoče naložiti." : "Nalagam …"), gM: prva ? opisVrstice(prva) : "", gGo: () => (prva ? odpri(prva) : void vsebine.refetch()),
    chips: POTREBE.map((_, i) => i).sort((a, b) => Number(b === odg.n) - Number(a === odg.n) || a - b).map((i) => ({ kljuc: i, t: POTREBE[i], go: () => setIskano(i), ...pil(f === i) })),
    zaT: "Zate: " + POTREBE[f]!.toLowerCase(), zate: ostale.slice(0, 5).map(vrstica),
    isk, isci: (x: ChangeEvent<HTMLInputElement>) => setIsk(x.target.value),
    kat: [...SKUPINE.map((k) => k[0]), "Shranjene"].map((t, i) => ({ t, on: kat === i, go: () => setKat(i), r: kat === i ? KREM : "transparent", o: kat === i ? 1 : 0.8, w: kat === i ? 600 : 400 })),
    vse: zadetki.map(vrstica), prazno: !zadetki.length && !vsebine.isLoading,
  };

  // ---------- jaz in paketi
  const teden = opravljene.data ?? new Set<number>();
  const geslo = async () => {
    const { error } = await supabase.auth.resetPasswordForEmail(jaz.data?.email ?? "", { redirectTo: `${window.location.origin}/reset-password` });
    if (error) toast.error("Povezave ni bilo mogoče poslati. Poskusi znova.");
    else toast.success("Povezavo za novo geslo smo ti poslali po e-pošti.");
  };
  const odjava = async () => {
    p.close();
    await supabase.auth.signOut();
    qc.clear();
    void navigate({ to: "/", replace: true });
  };
  const vrsteJaz = [
    { t: "Moj načrt", m: POTREBE[odg.n], go: () => void navigate({ to: "/onboarding" }) },
    { t: "Shranjene vaje", m: String(priljubljene.data?.length ?? 0), go: () => { setKat(SKUPINE.length); setIsk(""); pojdi("knjiznica"); } },
    { t: "Paket", m: jaz.data?.sub?.plan_type === "lifetime" ? "Doživljenjsko" : placnik ? "Premium" : "Brezplačno", go: na("paketi") },
    { t: "Oceni Carify", m: "", go: () => setOkno("ocena") },
    ...(jaz.data?.admin ? [{ t: "Urejanje vsebin", m: "", go: () => void navigate({ to: "/admin" }) }] : []),
    { t: "Spremeni geslo", m: "", go: () => void geslo() },
    { t: "Odjava", m: "", go: () => void odjava() },
  ].map((r, i) => ({ ...r, bt: i ? CRTA : "0" }));
  const n = teden.size;
  const profil = {
    ime: ime || "Jaz", vrsteJaz,
    tedenT: n === 0 ? "Ta teden te čaka prva vaja." : n === 1 ? "En dan z vajo ta teden." : n === 2 ? "Dva dneva z vajo ta teden." : n === 3 ? "Trije dnevi z vajo ta teden." : n === 4 ? "Štirje dnevi z vajo ta teden." : `${["Pet", "Šest", "Sedem"][n - 5]} dni z vajo ta teden.`,
    teden: ["P", "T", "S", "Č", "P", "S", "N"].map((t, i) => {
      const on = teden.has(i);
      return { kljuc: i, t, b: on ? KREM : "transparent", r: on ? "0" : "1.5px solid rgba(255,255,255,.7)", s: on ? "0 0 18px rgba(255,227,184,.6)" : "none", w: on ? 600 : 400 };
    }),
  };
  const zeljaPremium = useServerFn(captureLead);
  const kupi = async () => {
    if (premium) return void toast("Premium že imaš.");
    try {
      await zeljaPremium({ data: { email: jaz.data?.email ?? "", source: paket ? "zelja-dozivljenjsko" : "zelja-premium" } });
      toast("Plačila še pripravljamo. Tvojo željo smo si zapisali.");
    } catch {
      toast("Plačila še pripravljamo. Poskusi znova čez nekaj dni.");
    }
  };
  const paketi = {
    pgo: paket === 0 ? "Nadaljuj za 6,99 € na mesec" : "Nadaljuj za 89 €", kupi: () => void kupi(),
    ...Object.fromEntries([0, 1].flatMap((k) => { const x = pil(paket === k); return [["pa" + k, x.on], ["pr" + k, x.r], ["pg" + k, x.b], ["pc" + k, x.f], ["pp" + k, () => setPaket(k)]]; })),
  };

  // ---------- skupaj
  const caraPot = zaslon === "cara" && premium;
  const nav = !p.expanded && (["danes", "knjiznica", "pregled", "jaz"].includes(zaslon) || (zaslon === "cara" && !premium));
  const v = {
    ...custva, ...pregled, ...danes, ...profil, ...paketi, ...br, ...pogovor,
    brisi: pogovor.brisi, cs: br.on ? "60px" : "17px", cl: br.on ? "-.04em" : "0", ustaviD: na("danes"),
    go: { danes: na("danes"), knjiznica: na("knjiznica"), pregled: na("pregled"), jaz: na("jaz"), paketi: na("paketi"), ai: na("cara"), dnevnik: () => { setE(-1); pojdi("custva"); } },
    nav, navS: ["danes", "knjiznica", "pregled"].includes(zaslon), c4: zaslon === "cara" ? "page" : undefined,
    ...Object.fromEntries((["danes", "knjiznica", "pregled", "jaz"] as Zaslon[]).flatMap((z, i) => { const on = zaslon === z; return [["c" + i, on ? "page" : undefined], ["o" + i, on ? 1 : 0.78], ["d" + i, on ? 1 : 0]]; })),
    nad, pod, pc_nad: nad * 10, pc_pod: pod * 10, set_nad: (x: ChangeEvent<HTMLInputElement>) => setNad(Number(x.target.value)), set_pod: (x: ChangeEvent<HTMLInputElement>) => setPod(Number(x.target.value)),
    zap, setZap: (x: ChangeEvent<HTMLInputElement>) => setZap(x.target.value), pom: pomoc, nipom: !pomoc && !!predlog,
    prT: predlog?.title ?? "", prM: predlog ? `Predlog zate, ${predlog.duration_minutes} min` : "", prGo: () => predlog && odpri(predlog), shrani: () => void shrani(),
    ePo: e >= 0 ? lik((e % 10) / 9, 1 - Math.floor(e / 10) / 9, nad / 10, pod / 10, 62) : "",
  };
  useEffect(() => {
    if (zaslon === "zapis" && e < 0) pojdi("custva");
    if (pot === "/app/sounds") pojdi("knjiznica");
  }, [zaslon, e, pojdi, pot]);

  let pogled: ReactNode;
  let prizor: Prizor = "vecer";
  let lega: [number, number, number, number] = [37.5, 1, 1, 0];
  if (p.expanded && tr) {
    pogled = <Z.Predvajalnik v={predvajalnik} />;
    lega = [37 + (cas.duration ? (cas.time / cas.duration) * 13 : 0), 0.89, 1, 0];
  } else if (zaslon === "danes") {
    pogled = <Z.Danes v={v} />;
    prizor = ura === "noc" ? "noc" : zora ? "zora" : "vecer";
    lega = [zora ? 36.5 : 37.5, 1, 1, 0];
  } else if (zaslon === "knjiznica") { pogled = <Z.Knjiznica v={v} />; lega = [40, 0.8, 0.5, 0.58]; }
  else if (zaslon === "pregled") { pogled = <Z.Pregled v={v} />; prizor = "gozd"; lega = [0, 0, 0, 0.55]; }
  else if (zaslon === "custva") { pogled = <Z.Custva v={v} />; prizor = "gozd"; lega = [0, 0, 0, 0.5]; }
  else if (zaslon === "zapis") { pogled = e >= 0 ? <Z.Zapis v={v} /> : null; prizor = "gozd"; lega = [0, 0, 0, 0.58]; }
  else if (zaslon === "cara") { pogled = caraPot ? <Z.CaraPogovor v={v} /> : jaz.isLoading ? null : <Z.CaraUvod v={v} />; prizor = "gora"; lega = [0, 0, 0, caraPot ? 0.68 : 0.56]; }
  else if (zaslon === "dihanje") { pogled = <Z.Dihanje v={v} />; lega = [50, 0.6, 0, 0.2]; }
  else if (zaslon === "jaz") { pogled = <Z.Jaz v={v} />; lega = [41, 0.72, 1, 0.06]; }
  else { pogled = <Z.Paketi v={v} />; lega = [38.5, 0.8, 1, 0.04]; }

  const mreza = zaslon === "custva" && siroko && !p.expanded;
  return (
    <Ogrodje prizor={prizor} lega={lega} siroko={mreza ? (
      <div className="cf-mreza" onMouseLeave={() => setNadMisko(-1)}>
        <button type="button" className="cf-zapri" onClick={na("pregled")}>Zapri</button>
        <SirokaMreza v={v} />
      </div>
    ) : undefined}>
      <main key={p.expanded ? "predvajalnik" : zaslon} className={`vst cf-zaslon${p.track && !p.expanded && nav ? " cf-zmini" : ""}`}>
        <Pogled.Provider value={pogled}><Outlet /></Pogled.Provider>
        {zaslon === "pregled" && !p.expanded && zapisi.length > vsiZapisi && (
          <button type="button" className="cf-vec" onClick={() => setVsiZapisi((x) => x + 20)}>Starejši zapisi</button>
        )}
      </main>
      <Z.Navigacija v={v} />
      {p.track && !p.expanded && nav && (
        <div className="cf-mini" role="region" aria-label="Predvajalnik">
          <button type="button" onClick={() => p.setExpanded(true)}>{p.track.title}<small>{min(cas.time)}{cas.duration ? ` / ${min(cas.duration)}` : ""}</small></button>
          <button type="button" aria-label={p.status === "playing" ? "Premor" : "Predvajaj"} onClick={p.toggle}><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={p.status === "playing" ? PREMOR : PREDVAJAJ} /></svg></button>
          <button type="button" aria-label="Zapri predvajalnik" onClick={p.close}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        </div>
      )}
      {okno === "dnevnik" && (
        <Soglasje naslov="Tvoj dnevnik je zaseben." gumb="Strinjam se in shrani" onDa={() => void privoli("journal_consent_at")} onNe={() => setOkno(null)}>
          Zapisi o počutju so občutljivi podatki. Shranili jih bomo v tvoj račun, da lahko spremljaš svoje počutje. V aplikaciji jih vidiš samo ti, izbrišeš pa jih lahko kadar koli.
        </Soglasje>
      )}
      {okno === "cara" && (
        <Soglasje naslov="Preden začneva." gumb="Strinjam se" onDa={() => void privoli("ai_consent_at")} onNe={() => setOkno(null)}>
          Cara je umetna inteligenca. Tvoja sporočila obdela zunanji ponudnik umetne inteligence, v Carifyju pa jih ne shranjujemo. Ne piši imen, naslovov in drugih podatkov, po katerih bi te lahko prepoznali. Cara ni terapevtka in se lahko zmoti.
        </Soglasje>
      )}
      {okno === "ocena" && <Ocena userId={id} onKonec={() => setOkno(null)} />}
    </Ogrodje>
  );
}
