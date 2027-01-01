import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { captureLead } from "@/lib/leads.functions";
import { javnaMnenja } from "@/lib/mnenja.functions";
import { useDihanje, V478 } from "@/carify/dihanje";
import { predvajajMorje } from "@/carify/morje";
import { zapisi, PREDVAJAJ, PREMOR, CRTA, TINTA } from "@/carify/podatki";
import { Mnenja } from "@/carify/Mnenja";
import * as P from "@/carify/pogledi/Pristajalna";

const OPIS = "Vodene meditacije, dihalne vaje in zvoki za spanje v slovenščini. Začni brezplačno.";
export const Route = createFileRoute("/")({
  loader: () => javnaMnenja(),
  head: () => ({
    meta: [
      { title: "Carify – Tvoj miren prostor. Vsak dan." }, { name: "description", content: OPIS },
      { property: "og:title", content: "Carify – Tvoj miren prostor. Vsak dan." }, { property: "og:description", content: OPIS },
    ],
    links: [{ rel: "preload", as: "image", href: "/carify/vecer.webp" }],
  }),
  component: PrvaStran,
});

// [naslov, podnaslov, slika, premium]
type Vrsta = [string, string, string, boolean];
const IZBOR: Vrsta[][] = [
  [["5 minut za umiritev", "Vodena meditacija, 5 min", "gozd", false], ["Večerna sprostitev", "Vodena meditacija, 15 min", "vecer", true], ["Sprostitev celega telesa", "Vodena meditacija, 20 min", "travnik", true]],
  [["Dež", "Zvok, 30 min", "gozd", false], ["Dihanje 4-7-8", "Dihalna vaja, 4 min", "", false], ["Globok spanec", "Vodena sprostitev, 45 min", "gora", true]],
  [["Pet čutov, 5-4-3-2-1", "Vaja za tukaj in zdaj, 6 min", "praprot", false], ["Dihanje 4-7-8", "Dihalna vaja, 4 min", "", false], ["Meditacija ob tesnobi", "Vodena meditacija, 10 min", "morje", true]],
  [["Jutranja afirmacija", "Vodena vaja, 3 min", "zora", false], ["Jutranja joga", "Gibanje, 18 min", "travnik", true], ["Vrat in ramena", "Gibanje, 8 min", "gore", true]],
  [["Beli šum", "Zvok, 60 min", "gore", false], ["Pet čutov, 5-4-3-2-1", "Vaja za tukaj in zdaj, 6 min", "praprot", false], ["Kvadratno dihanje", "Dihalna vaja 4-4-4-4, 5 min", "", true]],
  [["Dnevnik hvaležnosti", "Zapis, 5 min", "vecer", false], ["Sočutje do sebe", "Vodena meditacija, 12 min", "praprot", true], ["Kamin", "Zvok, 30 min", "vecer", true]],
];
const DNEVI = [
  ["Zjutraj", "Začni dan počasi.", "Tri minute zase, preden se dan zares začne.", "Jutranja afirmacija", "Vodena vaja, 3 min"],
  ["Čez dan", "Zadihaj med opravki.", "Kratka dihalna vaja te umiri na avtobusu, v službi ali doma.", "Dihanje 4-7-8", "Dihalna vaja, 4 min"],
  ["Zvečer", "Pusti dan za sabo.", "Miren glas te vodi, dokler se misli ne umirijo.", "Večerna sprostitev", "Vodena meditacija, 15 min"],
  ["Ponoči", "Lažje zaspi.", "Vklopi zvok dežja ali morja in se prepusti spancu.", "Šum morja", "Zvok za spanje, 30 min"],
] as const;

function PrvaStran() {
  const navigate = useNavigate();
  const mnenja = Route.useLoaderData();
  const lead = useServerFn(captureLead);
  const [w, setW] = useState(0);
  const [c, setC] = useState(0);
  const [q, setQ] = useState(0);
  const [mail, setMail] = useState("");
  const [zv, setZv] = useState(-1);
  const tiho = useRef<(() => void) | null>(null);
  const br = useDihanje({ vzorec: V478, krogi: 1, naslov: "Zadihaj z\u00a0nami.", opis: "Ko se trikotnik razpre, vdihni. Ko se zapre, izdihni.", mirno: "En krog traja 19 sekund." });

  const ustavi = () => {
    tiho.current?.();
    tiho.current = null;
    setZv(-1);
  };
  const igra = zv >= 0;
  useEffect(() => {
    if (!igra) return;
    const od = Date.now();
    const id = window.setInterval(() => {
      const t = (Date.now() - od) / 1000;
      if (t >= 30) ustavi();
      else setZv(t);
    }, 250);
    return () => window.clearInterval(id);
  }, [igra]);
  useEffect(() => () => tiho.current?.(), []);
  // Prizori, ki jih ni na zaslonu, mirujejo, da stran ne troši baterije.
  useEffect(() => {
    const io = new IntersectionObserver((l) => l.forEach((e) => e.target.toggleAttribute("data-miruje", !e.isIntersecting)), { rootMargin: "80px" });
    document.querySelectorAll("[data-prizor]").forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  // Prijavljen član gre naravnost v aplikacijo.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => data.session && navigate({ to: "/app", replace: true })).catch(() => undefined);
  }, [navigate]);

  const prijavi = (e: FormEvent) => {
    e.preventDefault();
    const email = mail.trim();
    zapisi({ email });
    void lead({ data: { email, source: "landing" } }).catch(() => undefined);
    void navigate({ to: "/onboarding" });
  };
  const d = DNEVI[c]!;
  const v: Record<string, unknown> = {
    ...br, cs: br.on ? "72px" : "20px", cl9: br.on ? "-.04em" : "0", ch: br.on ? "80px" : "1.55",
    zvI: igra, zvP: igra ? `${((zv / 30) * 100).toFixed(1)}%` : "0%", zvD: igra ? PREMOR : PREDVAJAJ, zvT: igra ? `Šum morja, 0:${String(Math.ceil(30 - zv)).padStart(2, "0")}` : "Poslušaj vzorec",
    zvG: () => {
      if (igra) return ustavi();
      tiho.current = predvajajMorje();
      if (tiho.current) setZv(0);
    },
    vrs: IZBOR[w]!.map(([t, m, s, p], i) => ({ kljuc: t, t, m, img: s && `/carify/i_${s}.webp`, zn: !s, lock: p, free: !p, a: p ? "Premium" : "Brezplačno", bt: i ? CRTA : "0" })),
    ch1: d[1], cp: d[2], cv: d[3], cm: d[4], cc: c === 0 ? TINTA : "#FFFFFF",
    mail, setMail: (e: ChangeEvent<HTMLInputElement>) => setMail(e.target.value), prijavi,
  };
  IZBOR.forEach((_, i) => Object.assign(v, { ["wa" + i]: w === i, ["wo" + i]: w === i ? 1 : 0, ["wv" + i]: w === i ? "visible" : "hidden", ["wq" + i]: w === i ? 1 : 0.7, ["wp" + i]: () => setW(i) }));
  DNEVI.forEach((_, i) => Object.assign(v, { ["ca" + i]: c === i, ["co" + i]: c === i ? 1 : 0, ["cv" + i]: c === i ? "visible" : "hidden", ["cw" + i]: c === i ? 600 : 400, ["cp" + i]: () => setC(i) }));
  [0, 1, 2, 3, 4, 5].forEach((i) => Object.assign(v, { ["qa" + i]: q === i, ["qd" + i]: q === i ? "block" : "none", ["qi" + i]: q === i ? "M5 12h14" : "M5 12h14M12 5v14", ["qp" + i]: () => setQ(q === i ? -1 : i) }));

  return (
    <main id="vrh" className="cf-stran">
      <P.Vrh v={v} /><P.Uvodnik v={v} /><P.KajIsces v={v} /><P.Aplikacija v={v} /><P.ZadihajZNami v={v} />
      {mnenja.izjave.length >= 3 ? <Mnenja m={mnenja} /> : <P.Zakaj v={v} />}
      <P.DelDneva v={v} /><P.PaketiStran v={v} /><P.Vprasanja v={v} /><P.Zakljucek v={v} />
    </main>
  );
}
