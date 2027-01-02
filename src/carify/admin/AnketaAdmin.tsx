import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ANKETA, type Statistika } from "@/lib/anketa";
import { statistikaAnkete } from "@/lib/anketa.functions";

const OBDOBJA: [string, number | null][] = [["Zadnjih 7 dni", 7], ["Zadnjih 30 dni", 30], ["Ves čas", null]];

export function AnketaAdmin() {
  const [dni, setDni] = useState<number | null>(null);
  const [s, setS] = useState<Statistika | null>(null);
  const beri = useServerFn(statistikaAnkete);
  useEffect(() => {
    let velja = true;
    setS(null);
    void beri({ data: { dni } }).then((x) => velja && setS(x)).catch(() => velja && toast.error("Rezultatov ni bilo mogoče naložiti."));
    return () => { velja = false; };
  }, [beri, dni]);
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Skupni odgovori registriranih uporabnikov, brez imen. Če kdo odgovore spremeni, šteje zadnja različica.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Obdobje">
        {OBDOBJA.map(([t, d]) => (
          <button key={t} type="button" aria-pressed={dni === d} onClick={() => setDni(d)} className={`rounded-full px-4 py-2 text-sm font-semibold ${dni === d ? "bg-primary text-primary-foreground" : "bg-card"}`}>{t}</button>
        ))}
      </div>
      {!s ? <p className="text-sm text-muted-foreground">Nalagam …</p> : (
        <>
          <p>Anketo izpolnili: <strong>{s.izpolnili}</strong>. Registrirani brez ankete: <strong>{s.brez}</strong>.</p>
          {ANKETA.map((a) => {
            const x = s.stevci[a.k];
            return (
              <section key={a.k} className="rounded-2xl bg-card p-4">
                <h2 className="font-medium">{a.t}</h2>
                <p className="mb-3 text-sm text-muted-foreground">Število odgovorov: {x.odgovorili}{a.vec ? ". Možnih je bilo več izbir, zato vsota lahko preseže 100 %." : ""}</p>
                <ul className="space-y-2">
                  {a.m.map((t, i) => {
                    const d = x.odgovorili ? Math.round((x.n[i]! / x.odgovorili) * 100) : 0;
                    return (
                      <li key={t}>
                        <div className="flex justify-between gap-4 text-sm"><span>{t}</span><span className="tabular-nums">{x.n[i]} ({d} %)</span></div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true"><div className="h-full rounded-full bg-primary" style={{ width: `${d}%` }} /></div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
