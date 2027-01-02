import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { categoryLabel, GLASOVI } from "@/lib/content";
import { baza } from "../podatki";
import { pripraviKatalog } from "./pripraviKatalog";
import { jeVideo, KATEGORIJE, mapaZa, preberiKodo, vrstaPosnetka, type Koda } from "./skupno";

type Vaja = { id: string; code: string; title: string; media_url: string | null };
type Obstojeca = { code: string | null; id: string; title: string; media_url: string | null; media_type: string; category: string };
type Vrsta = { kljuc: string; file: File; naslov: string; kategorija: string; minute: number; sekunde: number; mesto: { koda: Koda; opis: string } | null; premium: boolean; cilj: string; stanje: "caka" | "nalaga" | "koncano" | "napaka" };

const poenostavi = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const uganiKategorijo = (s: string) => {
  const t = poenostavi(s);
  if (/\b(dih|dihanj|box|478|4 7 8)/.test(t)) return "dihalne-vaje";
  if (/\b(span|spalni|zaspi|noc|vecer)/.test(t)) return "spanje";
  if (/\b(dez|sum|morj|ocean|gozd|ogenj|kamin|klavir|zvok|ptic|veter|reka|potok)/.test(t)) return "zvoki";
  if (/\b(afirm|hvalezn|jutr)/.test(t)) return "afirmacije";
  if (/\b(joga|yoga)/.test(t)) return "joga";
  if (/\b(razteg|raztez|vrat|ramen)/.test(t)) return "raztezanje";
  return "meditacije";
};
const trajanje = (file: File) =>
  new Promise<number>((ok) => {
    const el = document.createElement(file.type.startsWith("video") ? "video" : "audio");
    const url = URL.createObjectURL(file);
    const konec = (n: number) => { URL.revokeObjectURL(url); ok(n); };
    el.preload = "metadata";
    el.onloadedmetadata = () => konec(Number.isFinite(el.duration) ? Math.max(1, Math.round(el.duration)) : 300);
    el.onerror = () => konec(300);
    el.src = url;
  });

/** Več posnetkov naenkrat: trajanje se prebere samo, ime datoteke pa predlaga naslov, zvrst in obstoječo vsebino. */
export function NaloziVec() {
  const [v, setV] = useState<Vrsta[]>([]);
  const [obst, setObst] = useState<Obstojeca[]>([]);
  const [vaje, setVaje] = useState<Vaja[]>([]);
  const [dela, setDela] = useState(false);
  const [nad, setNad] = useState(false);
  const osvezi = () => Promise.all([
    baza.from("content_items").select("id, code, title, media_url, media_type, category").order("title").then(({ data }: { data: Obstojeca[] | null }) => setObst(data ?? [])),
    baza.from("exercises").select("id, code, title, media_url").order("code").then(({ data }: { data: Vaja[] | null }) => setVaje(data ?? [])),
  ]);
  /** Kam sodi datoteka s kodo v imenu; brez ujemanja jo skrbnik razvrsti sam. */
  const najdiMesto = (ime: string): Vrsta["mesto"] => {
    const koda = preberiKodo(ime);
    if (!koda) return null;
    const cilj = koda.vrsta === "vaja" ? vaje.find((x) => x.code === koda.koda) : obst.find((x) => x.code === koda.koda);
    if (!cilj) return null;
    return { koda, opis: koda.vrsta === "izvedba" ? `${cilj.title}, ${GLASOVI.find(([g]) => g === koda.glas)![1]}, ${koda.dolzina}` : cilj.title };
  };
  const [pripravljen, setPripravljen] = useState(false);
  useEffect(() => {
    void pripraviKatalog().catch((e) => { console.error(e); toast.error("Seznama imen ni bilo mogoče pripraviti. Osveži stran."); }).then(osvezi).then(() => setPripravljen(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const nastavi = (k: string, x: Partial<Vrsta>) => setV((s) => s.map((r) => (r.kljuc === k ? { ...r, ...x } : r)));

  const dodaj = async (files: FileList | null) => {
    const dobre = [...(files ?? [])].filter((f) => /^(audio|video)\//.test(f.type) || /\.(mp3|m4a|wav|ogg|aac|mp4|mov)$/i.test(f.name));
    const nove = await Promise.all(dobre.map(async (file): Promise<Vrsta> => {
      const ime = file.name.replace(/\.[^.]+$/, "").replace(/[_]+/g, " ").replace(/\s+/g, " ").trim();
      const par = obst.find((o) => poenostavi(o.title) === poenostavi(ime));
      const sekunde = await trajanje(file);
      return { kljuc: crypto.randomUUID(), sekunde, mesto: najdiMesto(file.name), file, naslov: par?.title ?? ime.charAt(0).toUpperCase() + ime.slice(1), kategorija: uganiKategorijo(ime), minute: Math.max(1, Math.round(sekunde / 60)), premium: false, cilj: par?.id ?? "", stanje: "caka" };
    }));
    setV((s) => [...s, ...nove]);
  };
  /** Datoteka s kodo: izvedba meditacije, posnetek vaje ali posnetek vsebine. Vrne napako in prejšnjo datoteko. */
  const vpisiKodo = async (r: Vrsta, pot: string): Promise<{ error: unknown; prej?: string | null }> => {
    const k = r.mesto!.koda;
    if (k.vrsta === "vaja") {
      const x = vaje.find((y) => y.code === k.koda)!;
      return { ...(await baza.from("exercises").update({ media_url: pot }).eq("id", x.id)), prej: x.media_url };
    }
    const c = obst.find((y) => y.code === k.koda)!;
    if (k.vrsta === "vsebina") return { ...(await baza.from("content_items").update({ media_url: pot, duration_minutes: r.minute }).eq("id", c.id)), prej: c.media_url };
    const kljuc = { content_id: c.id, voice: k.glas, length: k.dolzina };
    const { data } = await baza.from("content_variants").select("media_url").match(kljuc).maybeSingle();
    return { ...(await baza.from("content_variants").upsert({ ...kljuc, media_url: pot, duration_seconds: r.sekunde }, { onConflict: "content_id,voice,length" })), prej: data?.media_url };
  };
  const nalozi = async () => {
    setDela(true);
    let ok = 0;
    for (const r of v.filter((x) => x.stanje !== "koncano")) {
      nastavi(r.kljuc, { stanje: "nalaga" });
      const video = jeVideo(r.file);
      const star = obst.find((o) => o.id === r.cilj);
      const pot = `${mapaZa(r.file)}/${crypto.randomUUID()}.${r.file.name.split(".").pop() ?? "mp3"}`;
      let prej = star?.media_url;
      const { error: e1 } = await supabase.storage.from("content-media").upload(pot, r.file, { contentType: r.file.type || (video ? "video/mp4" : "audio/mpeg") });
      const medij = { media_url: pot, duration_minutes: r.minute, media_type: vrstaPosnetka(video, star?.category ?? r.kategorija, star?.media_type) };
      const kodirana = !e1 && r.mesto ? await vpisiKodo(r, pot) : null;
      if (kodirana) prej = kodirana.prej;
      const { error: e2 } = e1 ? { error: e1 } : kodirana ? kodirana : r.cilj
        ? await baza.from("content_items").update(medij).eq("id", r.cilj)
        : await baza.from("content_items").insert({ ...medij, title: r.naslov.trim() || r.file.name, category: r.kategorija, is_premium: r.premium });
      if (e2 && !e1) await supabase.storage.from("content-media").remove([pot]);
      if (e2) console.error(e2);
      else {
        ok++;
        if (prej && !/^https?:/i.test(prej)) await supabase.storage.from("content-media").remove([prej]);
      }
      nastavi(r.kljuc, { stanje: e2 ? "napaka" : "koncano" });
    }
    setDela(false);
    void osvezi();
    toast(`Naloženih: ${ok}.`);
  };
  const polje = "h-10 rounded-lg border border-input bg-card px-3 text-sm";
  return (
    <div>
      <label
        onDragOver={(e) => { e.preventDefault(); setNad(true); }} onDragLeave={() => setNad(false)}
        onDrop={(e) => { e.preventDefault(); setNad(false); if (!pripravljen) return void toast("Trenutek, pripravljam seznam."); void dodaj(e.dataTransfer.files); }}
        className={`grid min-h-44 cursor-pointer place-items-center rounded-2xl border border-dashed p-6 text-center ${nad ? "border-primary bg-accent" : "border-input bg-card"}`}
      >
        <span><b className="block text-lg font-medium">Spusti posnetke sem ali jih izberi.</b><span className="text-sm text-muted-foreground">Lahko jih je več naenkrat. Trajanje preberemo sami, naslov in zvrst pa predlagamo iz imena datoteke. Datoteke iz pripravljenega paketa se razvrstijo same.</span></span>
        <input type="file" multiple disabled={!pripravljen} accept="audio/*,video/*" className="sr-only" onChange={(e) => { void dodaj(e.target.files); e.target.value = ""; }} />
      </label>
      <div className="mt-4 space-y-3">
        {v.map((r) => (
          <div key={r.kljuc} className="grid gap-2 rounded-2xl bg-card p-4 sm:grid-cols-2">
            <p className="truncate text-sm text-muted-foreground sm:col-span-2">{r.file.name}, {r.minute} min, {{ caka: "čaka", nalaga: "nalagam …", koncano: "naloženo", napaka: "ni uspelo, poskusi znova" }[r.stanje]}</p>
            {r.mesto ? <p className="sm:col-span-2">{r.mesto.opis}</p> : <><select aria-label="Kam sodi" className={`${polje} sm:col-span-2`} value={r.cilj} onChange={(e) => nastavi(r.kljuc, { cilj: e.target.value })}>
              <option value="">Nova vsebina</option>
              {obst.map((o) => <option key={o.id} value={o.id}>{o.title}{o.media_url ? " (zamenja obstoječi posnetek)" : ""}</option>)}
            </select>
            {!r.cilj && <>
              <input aria-label="Naslov" className={polje} value={r.naslov} onChange={(e) => nastavi(r.kljuc, { naslov: e.target.value })} />
              <select aria-label="Zvrst" className={polje} value={r.kategorija} onChange={(e) => nastavi(r.kljuc, { kategorija: e.target.value })}>{KATEGORIJE.map((k) => <option key={k} value={k}>{categoryLabel(k)}</option>)}</select>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={r.premium} onChange={(e) => nastavi(r.kljuc, { premium: e.target.checked })} /> Samo za Premium</label>
            </>}</>}
            {r.stanje !== "koncano" && <button type="button" className="justify-self-start text-sm underline" onClick={() => setV((s) => s.filter((x) => x.kljuc !== r.kljuc))}>Odstrani s seznama</button>}
          </div>
        ))}
      </div>
      {v.some((r) => r.stanje !== "koncano") && <Button className="mt-4 rounded-full" disabled={dela} onClick={() => void nalozi()}>{dela ? "Nalagam …" : "Naloži vse"}</Button>}
    </div>
  );
}
