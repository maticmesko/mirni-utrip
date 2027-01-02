import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { javniPosnetek } from "@/lib/katalog.functions";
import { isSound, jeDihanje, jeOdprta, jeRutina, jeZapis, normalizeCategory, type KatalogVsebina } from "@/lib/content";
import { navodilo, useDihanje, V478, type Vzorec } from "./dihanje";
import { Logo } from "./Logo";
import { slogDihanja } from "./DihanjeLik";
import { IzbiraIzvedbe, IzbiraTrajanja } from "./IzbiraIzvedbe";
import { Nakup, PoVaji, type PonudbaNakupa } from "./Nakup";
import { Ogrodje } from "./Ogrodje";
import { delDneva, min, opisVrstice, POTREBE, potrebe, PRAZNI, PREDVAJAJ, PREMOR, razvrsti, slicica } from "./podatki";
import { Dihanje } from "./pogledi/Zasloni";

const naVoljo = (i: KatalogVsebina) => !i.is_premium && jeOdprta(i) && !jeZapis(i) && i.media_type !== "video" && !jeRutina(i);

/** Knjižnica brez računa: brezplačne vaje se odprejo takoj, račun ponudimo šele po vaji. */
export function GostKnjiznica({ vsebine: vse, za, vaja, onIzbira }: { vsebine: KatalogVsebina[]; za?: number; vaja?: string; onIzbira: (x: { za?: number; vaja?: string }) => void }) {
  const vsebine = vse.filter(jeOdprta);
  const ustrezne = za === undefined ? [] : vsebine.filter((i) => potrebe(i).includes(za));
  const meditacije = vsebine.some((i) => normalizeCategory(i.category) === "meditacije");
  const odprta = vsebine.find((i) => i.id === vaja && naVoljo(i));
  const [izvedba, setIzvedba] = useState<{ vaja: string; id: string } | null>(null);
  const izbiraj = !!odprta && ((odprta.izvedbe?.length ?? 0) > 1 || isSound(odprta)) && izvedba?.vaja !== odprta.id;
  const izbrana = izbiraj ? undefined : odprta;
  const [konec, setKonec] = useState(false);
  const [nakup, setNakup] = useState<PonudbaNakupa | null>(null);
  const seznam = za === undefined
    ? [...vsebine].sort((a, b) => Number(naVoljo(b)) - Number(naVoljo(a)))
    : razvrsti(ustrezne.length ? ustrezne : vsebine, za, "dan", { ...PRAZNI, n: za, dl: 2 }, (i) => !i.is_premium);
  const zapri = () => { setIzvedba(null); onIzbira({ za }); };
  // Izbrani cilj naj bo viden tudi, ko je v vrsti daleč desno.
  useEffect(() => {
    document.querySelector(".cf-zetoni [aria-pressed=true]")?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [za, izbrana]);
  return (
    <Ogrodje prizor={izbrana ? "gora" : "gozd"} lega={[38, 0.7, 1, izbrana ? 0.1 : 0.42]}>
      <main className="vst cf-zaslon" key={izbrana?.id ?? "seznam"}>
        {izbrana ? (
          jeDihanje(izbrana)
            ? <GostDihanje i={izbrana} onZapri={zapri} onPremium={() => setNakup({})} onKonec={() => setKonec(true)} />
            : <GostZvok i={{ ...izbrana, izvedba: izvedba?.vaja === izbrana.id && !isSound(izbrana) ? izvedba.id : undefined }} minute={isSound(izbrana) ? Number(izvedba?.id ?? 0) : undefined} onZapri={zapri} onPremium={() => setNakup({})} onKonec={() => setKonec(true)} />
        ) : (
          <div className="sc cf-gost">
            <a href="/" aria-label="Carify, na prvo stran"><Logo sirina={112} /></a>
            <h1>Knjižnica.</h1>
            <p>Brezplačne vaje odpreš takoj, brez računa.</p>
            <div className="sc cf-zetoni" role="group" aria-label="Kaj danes potrebuješ?">
              <button type="button" aria-pressed={za === undefined} onClick={() => onIzbira({})}>Vse</button>
              {POTREBE.map((t, n) => <button key={t} type="button" aria-pressed={za === n} onClick={() => onIzbira({ za: n })}>{t}</button>)}
            </div>
            {za !== undefined && !ustrezne.length && <p>Vaje za ta cilj še pripravljamo. Medtem poskusi eno od teh.</p>}
            <ul>
              {seznam.map((i) => {
                const gre = naVoljo(i);
                const img = slicica(i);
                const vsebina = <><span className="cf-slicica">{img ? <img src={img} alt="" /> : <Trikotnik />}</span><span><b>{i.title}</b><small>{opisVrstice(i)}</small></span></>;
                return (
                  <li key={i.id}>
                    {gre ? <button type="button" onClick={() => onIzbira({ za, vaja: i.id })}>{vsebina}<em>Začni</em></button>
                      : i.is_premium ? <button type="button" onClick={() => setNakup({ naslov: `${i.title} je del Premiuma.`, opis: "Odpre se takoj po nakupu, skupaj z vsemi drugimi vajami." })}>{vsebina}<em>Premium</em></button>
                      : <a href="/onboarding">{vsebina}<em>Z računom</em></a>}
                  </li>
                );
              })}
            </ul>
            {!meditacije && <p>Vodene meditacije in zvoke za spanje še pripravljamo.</p>}
            <a href="/onboarding" className="cf-gumb">Ustvari brezplačen račun</a>
            <a href="/auth" className="cf-tiho">Že imam račun</a>
          </div>
        )}
        {izbiraj && odprta && isSound(odprta) && <IzbiraTrajanja key={odprta.id} i={odprta} onZapri={zapri} onIzbira={(m) => setIzvedba({ vaja: odprta.id, id: String(m) })} />}
        {izbiraj && odprta && !isSound(odprta) && <IzbiraIzvedbe key={odprta.id} i={odprta} onZapri={zapri} onIzbira={(x) => setIzvedba({ vaja: odprta.id, id: x.id })} />}
        {konec && !nakup && <PoVaji naslov="Vaja je končana." opis="Odkleni vse vaje ali nadaljuj z brezplačnim računom, osebnim načrtom in dnevnikom počutja." onPremium={() => setNakup({})} onZapri={() => { setKonec(false); zapri(); }} />}
        {nakup && <Nakup {...nakup} gumbUspeh="Sestavi moj načrt" onZapri={() => setNakup(null)} onUspeh={() => window.location.assign("/onboarding")} />}
      </main>
    </Ogrodje>
  );
}

const Trikotnik = () => <svg width="28" height="28" viewBox="38 38 124 124" aria-hidden="true" fill="#FFF"><path d="M100 40 118 76H82Z" /><path d="M77 85.5H123L130.5 100.5H69.5Z" /><path d="M65 110.5H135L142.5 125.5H57.5Z" /><path d="M52.5 135H147.5L160 160H40Z" /></svg>;

type Del = { i: KatalogVsebina; onZapri: () => void; onPremium: () => void; onKonec: () => void };

function GostDihanje({ i, onZapri, onPremium, onKonec }: Del) {
  const x = i.breath_pattern;
  const vzorec: Vzorec = x && x.length >= 3 ? [x[0]!, x[1]!, x[2]!, x[3] ?? 0] : V478;
  const krogi = Math.max(1, Math.round((i.duration_minutes * 60) / vzorec.reduce((a, b) => a + b, 0)));
  const br = useDihanje({ vzorec, krogi, naslov: i.title, opis: navodilo(slogDihanja(i.breath_style)), mirno: `Trajanje: ${i.duration_minutes} min.`, onKonec });
  return <><Dihanje v={{ ...br, slog: slogDihanja(i.breath_style), cs: br.on ? "60px" : "17px", cl: br.on ? "-.04em" : "0", ustaviD: onZapri }} />{!br.on && <button type="button" className="cf-nazaj cf-desno" onClick={onPremium}>Premium</button>}</>;
}

/** Pri zvokih je minute izbrano trajanje (0 pomeni brez konca), posnetek pa se vmes ponavlja. */
function GostZvok({ i, minute, onZapri, onPremium, onKonec }: Del & { minute?: number }) {
  const zvok = minute !== undefined;
  const igrano = useRef({ zadnji: 0, vse: 0 });
  const posnetek = useServerFn(javniPosnetek);
  const a = useRef<HTMLAudioElement>(null);
  const [url, setUrl] = useState("");
  const [igra, setIgra] = useState(false);
  const [t, setT] = useState(0);
  const [d, setD] = useState(i.duration_minutes * 60);
  useEffect(() => {
    let ziv = true;
    posnetek({ data: { contentId: i.id, izvedba: i.izvedba } }).then((r) => { if (!ziv) return; if (r.ok) setUrl(r.url); else toast.error("Posnetka trenutno ni mogoče predvajati."); }).catch(() => ziv && toast.error("Posnetka trenutno ni mogoče predvajati."));
    return () => { ziv = false; };
  }, [i.id, i.izvedba, posnetek]);
  const preklopi = () => {
    if (!a.current || !url) return;
    if (igra) a.current.pause();
    else void a.current.play().catch(() => toast.error("Posnetka ni bilo mogoče predvajati. Poskusi znova."));
  };
  return (
    <div className="cf-gostzvok">
      <button type="button" className="cf-nazaj" onClick={onZapri}>Zapri</button>
      <button type="button" className="cf-nazaj cf-desno" onClick={onPremium}>Premium</button>
      <h1>{i.title}</h1>
      <p>{opisVrstice(i)}</p>
      {url && <audio ref={a} src={url} autoPlay onPlay={() => setIgra(true)} onPause={() => setIgra(false)} onEnded={onKonec} loop={zvok} onTimeUpdate={(e) => {
        const c = e.currentTarget.currentTime;
        const o = igrano.current;
        if (c > o.zadnji && c - o.zadnji < 2) o.vse += c - o.zadnji;
        o.zadnji = c;
        setT(minute ? o.vse : c);
        if (minute && o.vse >= minute * 60) { e.currentTarget.pause(); o.vse = 0; onKonec(); }
      }} onDurationChange={(e) => Number.isFinite(e.currentTarget.duration) && setD(minute ? minute * 60 : e.currentTarget.duration)} />}
      <input type="range" className="rg" aria-label="Položaj v posnetku" min={0} max={Math.max(1, Math.round(d))} value={Math.round(t)} onChange={(e) => { if (a.current && !minute) a.current.currentTime = Number(e.target.value); }} style={{ "--t": `linear-gradient(to right,#FFE3B8 ${(t / Math.max(1, d)) * 100}%,rgba(255,255,255,.3) 0)`, "--k": "#FFE3B8" } as CSSProperties} />
      <div><span>{min(t)}</span><span>{min(Math.max(0, d - t))}</span></div>
      <button type="button" className="cf-igraj" disabled={!url} onClick={preklopi} aria-label={igra ? "Ustavi" : "Predvajaj"}><svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={igra ? PREMOR : PREDVAJAJ} /></svg></button>
    </div>
  );
}
