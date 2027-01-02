import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { captureLead } from "@/lib/leads.functions";
import { prvaStran } from "@/lib/katalog.functions";
import { useDihanje, V478 } from "@/carify/dihanje";
import { zapisi, CRTA, opisVrstice, PRAZNI, PREDVAJAJ, PREMOR, potrebe, razvrsti, slicica, min } from "@/carify/podatki";
import { TELEFON } from "@/carify/Foto";
import { Mnenja } from "@/carify/Mnenja";
import { PaketiStran } from "@/carify/Prodaja";
import { Nakup, PoVaji, type PonudbaNakupa } from "@/carify/Nakup";
import { jeOdprta, jeZapis, normalizeCategory } from "@/lib/content";
import * as P from "@/carify/pogledi/Pristajalna";

/** Telefoni in tablice; isti pogoj je v styles.css. */
const DOTIK = "(max-width: 1024px), (hover: none) and (pointer: coarse)";
const NASLOV = "Carify – Pet minut zase. Vsak dan.";
const OPIS = "Vodene meditacije v slovenščini, sproščujoči zvoki in dihalne vaje. Začni brezplačno in brez kartice.";
export const Route = createFileRoute("/")({
  loader: () => prvaStran(),
  head: ({ loaderData }) => {
    const izvor = loaderData?.izvor ?? "";
    return {
      meta: [
        { title: NASLOV }, { name: "description", content: OPIS },
        { property: "og:title", content: NASLOV }, { property: "og:description", content: OPIS }, { property: "og:url", content: `${izvor}/` },
        { property: "og:image", content: `${izvor}/carify/predogled.jpg` }, { property: "og:image:width", content: "1200" }, { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: "Pomol ob jezeru v večernem soncu in logotip Carify" },
        { name: "twitter:title", content: NASLOV }, { name: "twitter:description", content: OPIS }, { name: "twitter:image", content: `${izvor}/carify/predogled.jpg` },
      ],
      links: [{ rel: "canonical", href: `${izvor}/` }, { rel: "preload", as: "image", href: "/carify/vecer_mt.webp", media: TELEFON }, { rel: "preload", as: "image", href: "/carify/vecer_t.webp", media: `not all and ${TELEFON}` }],
    };
  },
  component: PrvaStran,
});

function PrvaStran() {
  const navigate = useNavigate();
  const { mnenja, vsebine: vseVsebine, placila, vzorec } = Route.useLoaderData();
  const vsebine = vseVsebine.filter(jeOdprta);
  const lead = useServerFn(captureLead);
  const [w, setW] = useState(0);
  const [videni, setVideni] = useState([0]);
  const [q, setQ] = useState(-1);
  const [mail, setMail] = useState("");
  const [zv, setZv] = useState(-1);
  const zvok = useRef<HTMLAudioElement | null>(null);
  const [dolzina, setDolzina] = useState(0);
  const [poVaji, setPoVaji] = useState(false);
  const [nakup, setNakup] = useState<PonudbaNakupa | null>(null);
  const [posiljam, setPosiljam] = useState(false);
  const br = useDihanje({ vzorec: V478, krogi: 1, naslov: "Zadihaj z\u00a0nami.", opis: "Ko se trikotnik razpre, vdihni. Ko se zapre, izdihni.", mirno: "En krog traja 19 sekund.", onKonec: () => setPoVaji(true) });

  const igra = zv >= 0;
  const naVoljo = (i: (typeof vsebine)[number]) => !i.is_premium && jeOdprta(i) && !jeZapis(i);
  const prva = vsebine.find(naVoljo);
  // Število pokažemo šele, ko je posnetih vsaj pet meditacij, in vedno iz prave knjižnice.
  const meditacij = vsebine.filter((i) => normalizeCategory(i.category) === "meditacije").length;
  // Prizori, ki jih ni na zaslonu, mirujejo, da stran ne troši baterije.
  useEffect(() => {
    const io = new IntersectionObserver((l) => l.forEach((e) => e.target.toggleAttribute("data-miruje", !e.isIntersecting)), { rootMargin: "80px" });
    document.querySelectorAll("[data-prizor]").forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  // Telefon in tablica: deli strani se mirno pokažejo, ko pridejo na vrsto. Brez skripte ali pri omejenem gibanju so vidni takoj.
  useEffect(() => {
    if (!window.matchMedia(DOTIK).matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const deli = [...document.querySelectorAll<HTMLElement>(".cf-stran section:not(.he) h2, .cf-stran h2 + p, .cf-potrebe, .plk, .tlf, .cf-paketa > div, .cf-primerjava, #pomoc h2 + div, .fo")]
      .filter((e) => !e.closest("#dihanje") && e.getBoundingClientRect().top > window.innerHeight);
    const io = new IntersectionObserver((l) => l.forEach((e) => {
      if (!e.isIntersecting) return;
      // Telefoni so v vrsti, ki se pomika vstran, zato se pokažejo skupaj.
      (e.target.classList.contains("tlf") ? e.target.parentElement!.querySelectorAll(".tlf") : [e.target]).forEach((x) => x.classList.add("od-v"));
      io.unobserve(e.target);
    }), { rootMargin: "0px 0px -7% 0px" });
    deli.forEach((e) => { e.classList.add("od"); io.observe(e); });
    return () => { io.disconnect(); deli.forEach((e) => e.classList.remove("od", "od-v")); };
  }, []);

  // Prijavljen član gre naravnost v aplikacijo.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => data.session && navigate({ to: "/app", replace: true })).catch(() => undefined);
  }, [navigate]);

  const prijavi = async (e: FormEvent) => {
    e.preventDefault();
    if (posiljam) return;
    const email = mail.trim();
    zapisi({ email });
    setPosiljam(true);
    // Počakamo na shranjevanje, a ob zelo slabi povezavi obiskovalca ne zadržimo dlje kot osem sekund.
    const r = await Promise.race([lead({ data: { email, source: "landing" } }).catch(() => ({ ok: false })), new Promise<{ ok: boolean }>((ok) => window.setTimeout(() => ok({ ok: false }), 8000))]);
    if (!r.ok) toast("E-naslova nismo mogli shraniti, lahko pa nadaljuješ.");
    void navigate({ to: "/onboarding" });
  };
  const ustrezne = vsebine.filter((i) => potrebe(i).includes(w));
  const v: Record<string, unknown> = {
    ...br, cs: br.on ? "72px" : "20px", cl9: br.on ? "-.04em" : "0", ch: br.on ? "80px" : "1.55",
    podnaslov: vzorec?.meditacija ? "Vodene meditacije v slovenščini, sproščujoči zvoki in dihalne vaje. Začni s prvo meditacijo brezplačno." : meditacij ? "Vodene meditacije v slovenščini, sproščujoči zvoki in dihalne vaje. Prvo vajo preizkusi takoj, brez računa." : "Dihalne vaje in dnevnik počutja, kmalu tudi vodene meditacije.",
    zaupanje: meditacij >= 5 ? `${meditacij} meditacij v slovenščini. Začneš brezplačno. Brez kartice.` : "V slovenščini. Brezplačno. Brez kartice.",
    prva: prva ? `/knjiznica?vaja=${prva.id}` : "/knjiznica", knj: `/knjiznica?za=${w}`,
    zvJe: !!vzorec, zvI: igra, zvP: igra && dolzina ? `${((zv / dolzina) * 100).toFixed(1)}%` : "0%", zvD: igra ? PREMOR : PREDVAJAJ,
    zvT: igra ? `${vzorec?.naslov}, ${min(Math.max(0, dolzina - zv))}` : vzorec?.meditacija ? "Poslušaj meditacijo" : "Poslušaj posnetek",
    zvG: () => {
      const a = zvok.current;
      if (!a) return;
      if (igra) a.pause();
      else void a.play().catch(() => toast.error("Posnetka ni bilo mogoče predvajati. Poskusi znova."));
    },
    vrs: razvrsti(ustrezne.length ? ustrezne : vsebine, w, "dan", { ...PRAZNI, n: w, kd: 1, dl: 2, iz: 1 }, (i) => !i.is_premium).slice(0, 3).map((i, j) => {
      const img = slicica(i);
      return { kljuc: i.id, t: i.title, m: opisVrstice(i), img, zn: !img, lock: i.is_premium, free: naVoljo(i), a: i.is_premium ? "Premium" : naVoljo(i) ? "Predvajaj" : "Kmalu",
        href: i.is_premium ? "#paketi" : naVoljo(i) ? `/knjiznica?vaja=${i.id}` : `/knjiznica?za=${w}`, bt: j ? CRTA : "0" };
    }),
    pakF: placila ? "V aplikaciji odpri Jaz, nato Račun in zasebnost. Premium ti ostane do konca plačanega obdobja." : "Nakup še ni mogoč. Ko bo, bo naročnino mogoče kadar koli odpovedati v računu.",
    mail, setMail: (e: ChangeEvent<HTMLInputElement>) => setMail(e.target.value), prijavi,
  };
  [0, 1, 2, 3, 4, 5].forEach((i) => Object.assign(v, { ["wa" + i]: w === i, ["wo" + i]: w === i ? 1 : 0, ["wv" + i]: w === i ? "visible" : "hidden", ["wq" + i]: w === i ? 1 : 0.7, ["wm" + i]: videni.includes(i), ["wp" + i]: () => { setW(i); setVideni((x) => (x.includes(i) ? x : [...x, i])); } }));
  [0, 1, 2, 3, 4, 5].forEach((i) => Object.assign(v, { ["qa" + i]: q === i, ["qd" + i]: q === i ? "block" : "none", ["qi" + i]: q === i ? "M5 12h14" : "M5 12h14M12 5v14", ["qp" + i]: () => setQ(q === i ? -1 : i) }));

  return (
    <main id="vrh" className="cf-stran">
      {vzorec && <audio ref={zvok} src={vzorec.url} preload="none" onPlay={(e) => setZv(e.currentTarget.currentTime)} onPause={() => setZv(-1)} onEnded={() => setZv(-1)} onDurationChange={(e) => setDolzina(e.currentTarget.duration || 0)} onTimeUpdate={(e) => !e.currentTarget.paused && setZv(e.currentTarget.currentTime)} />}
      <P.Vrh v={v} /><P.KajIsces v={v} /><P.Aplikacija v={v} /><P.ZadihajZNami v={v} />
      {mnenja.izjave.length >= 3 && <Mnenja m={mnenja} />}
      <PaketiStran placila={placila} onIzberi={(paket) => setNakup({ paket })} /><P.Vprasanja v={v} /><P.Zakljucek v={v} />
      {poVaji && !nakup && <PoVaji naslov="To je bil en krog." opis="V Carifyju te čakajo še daljše dihalne vaje, joga, raztezanje, zvoki in meditacije." onZapri={() => setPoVaji(false)} onPonovi={() => { setPoVaji(false); br.dihaj(); }} onPremium={() => { setPoVaji(false); setNakup({}); }} />}
      {nakup && <Nakup {...nakup} gumbUspeh="Sestavi moj načrt" onZapri={() => setNakup(null)} onUspeh={() => void navigate({ to: "/onboarding" })} />}
    </main>
  );
}
