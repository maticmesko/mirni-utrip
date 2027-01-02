import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { baza, jePripravljena, type Vsebina } from "./podatki";

export type DanPrograma = { dan: number; naslov: string; vaja: Vsebina; opravljen: boolean };
export type ProgramPodatki = { id: string; title: string; description: string | null; is_premium: boolean; dnevi: DanPrograma[]; zacet: string | null };
type P = { id: string; title: string; description: string | null; is_premium: boolean; number_of_days: number };
type D = { program_id: string; day_number: number; title: string; content_id: string | null };

/** Program se pokaže šele, ko ima vse dni in je za vsak dan vaja res na voljo. */
export function pripravljeni(programi: P[], dnevi: D[], vsebine: Vsebina[], zaceti: Map<string, string>, opravljeno: { content_id: string; completed_at: string }[]): ProgramPodatki[] {
  return programi.flatMap((p) => {
    const moji = dnevi.filter((d) => d.program_id === p.id).sort((a, b) => a.day_number - b.day_number);
    const vaje = moji.map((d) => vsebine.find((v) => v.id === d.content_id && jePripravljena(v)));
    if (!moji.length || moji.length !== p.number_of_days || vaje.some((v) => !v)) return [];
    const zacet = zaceti.get(p.id) ?? null;
    // Vsaka opravljena vaja po začetku šteje za en dan, tudi če se ista vaja v programu ponovi.
    const ostalo = opravljeno.filter((o) => zacet && o.completed_at >= zacet).map((o) => o.content_id);
    return [{ id: p.id, title: p.title, description: p.description, is_premium: p.is_premium, zacet, dnevi: moji.map((d, i) => {
      const k = ostalo.indexOf(d.content_id!);
      if (k >= 0) ostalo.splice(k, 1);
      return { dan: d.day_number, naslov: d.title, vaja: vaje[i]!, opravljen: k >= 0 };
    }) }];
  });
}

export function useProgrami(userId: string, vsebine: Vsebina[]) {
  return useQuery({
    queryKey: ["cf-programi", userId, vsebine.filter(jePripravljena).length], enabled: !!userId && vsebine.length > 0,
    queryFn: async () => {
      const [p, d, n, o] = await Promise.all([
        baza.from("programs").select("id, title, description, is_premium, number_of_days").order("title"),
        baza.from("program_days").select("program_id, day_number, title, content_id"),
        baza.from("program_progress").select("program_id, started_at").eq("user_id", userId),
        baza.from("completed_sessions").select("content_id, completed_at").eq("user_id", userId).order("completed_at").limit(1000),
      ]);
      const napaka = [p, d, n, o].find((x) => x.error);
      if (napaka) throw napaka.error;
      return pripravljeni(p.data, d.data, vsebine, new Map(n.data.map((x: { program_id: string; started_at: string }) => [x.program_id, x.started_at])), o.data);
    },
  });
}

export function Program({ p, vrstica, userId, onZapri }: { p: ProgramPodatki; vrstica: (i: Vsebina) => { opis: string; zaklenjena: boolean; odpri: () => void }; userId: string; onZapri: () => void }) {
  const qc = useQueryClient();
  const naslednji = p.dnevi.find((d) => !d.opravljen);
  const zacni = async () => {
    const { error } = await baza.from("program_progress").upsert({ user_id: userId, program_id: p.id, started_at: new Date().toISOString() }, { onConflict: "user_id,program_id" });
    if (error) return void toast.error("Programa ni bilo mogoče začeti. Poskusi znova.");
    await qc.invalidateQueries({ queryKey: ["cf-programi"] });
  };
  return (
    <div className="cf-racun">
      <button type="button" className="cf-nazaj" onClick={onZapri}>Nazaj</button>
      <h1>{p.title}</h1>
      <p>{p.description}</p>
      <div className="sc">
        {p.dnevi.map((d) => {
          const v = vrstica(d.vaja);
          return <button key={d.dan} type="button" disabled={!p.zacet} onClick={v.odpri}><span>{d.dan}. dan: {d.naslov}</span><small>{d.opravljen ? "Opravljeno" : v.zaklenjena ? "Premium" : v.opis}</small></button>;
        })}
      </div>
      {!p.zacet ? <button type="button" className="cf-gumb" onClick={() => void zacni()}>Začni program</button>
        : naslednji ? <button type="button" className="cf-gumb" onClick={() => vrstica(naslednji.vaja).odpri()}>Nadaljuj, {naslednji.dan}. dan</button>
        : <button type="button" className="cf-gumb" onClick={() => void zacni()}>Začni znova</button>}
    </div>
  );
}
