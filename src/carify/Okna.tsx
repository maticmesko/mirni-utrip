import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { baza } from "./podatki";

function Okno({ naslov, onZapri, children }: { naslov: string; onZapri: () => void; children: ReactNode }) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => e.key === "Escape" && onZapri();
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [onZapri]);
  return (
    <div className="cf-okno" onClick={(e) => e.target === e.currentTarget && onZapri()}>
      <div role="dialog" aria-modal="true" aria-label={naslov}>
        <h2>{naslov}</h2>
        {children}
      </div>
    </div>
  );
}

export function Soglasje({ naslov, gumb, onDa, onNe, children }: { naslov: string; gumb: string; onDa: () => void; onNe: () => void; children: ReactNode }) {
  return (
    <Okno naslov={naslov} onZapri={onNe}>
      <p>{children}</p>
      <p><a href="/zasebnost" target="_blank" rel="noreferrer">Preberi več o zasebnosti</a></p>
      <button type="button" className="cf-gumb" onClick={onDa} autoFocus>{gumb}</button>
      <button type="button" className="cf-tiho" onClick={onNe}>Ne zdaj</button>
    </Okno>
  );
}

/** Prava mnenja pravih uporabnikov. Objavljena so šele s privolitvijo in po pregledu. */
export function Ocena({ userId, onKonec }: { userId: string; onKonec: () => void }) {
  const [o, setO] = useState(0);
  const [objava, setObjava] = useState(false);
  const [dela, setDela] = useState(false);
  const poslji = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!o) return void toast("Izberi oceno od 1 do 5.");
    const f = new FormData(e.currentTarget);
    setDela(true);
    const { error } = await baza.from("reviews").insert({
      user_id: userId, rating: o, comment: String(f.get("mnenje") ?? "").trim() || null, display_name: String(f.get("ime") ?? "").trim() || null,
      place: String(f.get("kraj") ?? "").trim() || null, consent_public: objava,
    });
    setDela(false);
    if (error) return void toast.error(error.code === "23505" ? "Tvojo oceno že imamo. Hvala." : "Ocene ni bilo mogoče poslati. Poskusi znova.");
    toast.success("Hvala za tvoje mnenje.");
    onKonec();
  };
  return (
    <Okno naslov="Kako ti je všeč Carify?" onZapri={onKonec}>
      <form onSubmit={poslji}>
        <div className="cf-ocene" role="radiogroup" aria-label="Ocena od 1 do 5">
          {[1, 2, 3, 4, 5].map((i) => <button key={i} type="button" role="radio" aria-checked={o === i} onClick={() => setO(i)}>{i}</button>)}
        </div>
        <textarea name="mnenje" maxLength={400} rows={3} aria-label="Mnenje" placeholder="Kaj ti je pomagalo? Kaj bi bilo lahko bolje?" />
        <label className="cf-kljukica"><input type="checkbox" checked={objava} onChange={(e) => setObjava(e.target.checked)} /> Mnenje lahko objavite na strani Carify.</label>
        {objava && <div className="cf-dva"><input name="ime" required maxLength={40} aria-label="Ime" placeholder="Ime" /><input name="kraj" maxLength={60} aria-label="Kraj" placeholder="Kraj" /></div>}
        <button type="submit" className="cf-gumb" disabled={dela}>Pošlji</button>
        <button type="button" className="cf-tiho" onClick={onKonec}>Ne zdaj</button>
      </form>
    </Okno>
  );
}
