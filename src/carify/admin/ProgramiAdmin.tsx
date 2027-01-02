import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { baza, jePripravljena, type Vsebina } from "../podatki";

type P = { id: string; title: string; number_of_days: number };
type D = { id?: string; day_number: number; title: string; content_id: string };

export function ProgramiAdmin() {
  const [programi, setProgrami] = useState<P[]>([]);
  const [vsebine, setVsebine] = useState<Vsebina[]>([]);
  const [izbran, setIzbran] = useState<P | null>(null);
  const [dnevi, setDnevi] = useState<D[]>([]);
  const [dela, setDela] = useState(false);
  useEffect(() => {
    void baza.from("programs").select("id, title, number_of_days").order("title").then(({ data }: { data: P[] | null }) => setProgrami(data ?? []));
    void baza.from("content_items").select("*").order("title").then(({ data }: { data: Vsebina[] | null }) => setVsebine(data ?? []));
  }, []);
  const odpri = async (p: P) => {
    const { data } = await baza.from("program_days").select("id, day_number, title, content_id").eq("program_id", p.id);
    setDnevi(Array.from({ length: p.number_of_days }, (_, i) => {
      const d = (data as D[] | null)?.find((x) => x.day_number === i + 1);
      return { id: d?.id, day_number: i + 1, title: d?.title ?? "", content_id: d?.content_id ?? "" };
    }));
    setIzbran(p);
  };
  const shrani = async () => {
    if (!izbran) return;
    setDela(true);
    const polni = dnevi.filter((d) => d.content_id);
    const vpis = (d: D) => ({ program_id: izbran.id, day_number: d.day_number, title: d.title.trim() || vsebine.find((v) => v.id === d.content_id)!.title, content_id: d.content_id });
    const r = await Promise.all([
      ...polni.map((d) => (d.id ? baza.from("program_days").update(vpis(d)).eq("id", d.id) : baza.from("program_days").insert(vpis(d)))),
      ...dnevi.filter((d) => d.id && !d.content_id).map((d) => baza.from("program_days").delete().eq("id", d.id)),
    ]);
    setDela(false);
    if (r.some((x) => x.error)) toast.error("Vseh dni ni bilo mogoče shraniti.");
    else toast.success("Program je shranjen.");
    await odpri(izbran);
  };
  const polje = "h-10 w-full rounded-lg border border-input bg-card px-3 text-sm";
  const pripravljen = (d: D) => { const v = vsebine.find((x) => x.id === d.content_id); return !!v && jePripravljena(v); };
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Program se v aplikaciji pokaže sam, ko ima vsak dan vajo, ki je že na voljo.</p>
      {!izbran && programi.map((p) => <button key={p.id} type="button" onClick={() => void odpri(p)} className="flex w-full justify-between rounded-2xl bg-card p-4 text-left"><span className="font-medium">{p.title}</span><span className="text-sm text-muted-foreground">{p.number_of_days} dni</span></button>)}
      {izbran && (
        <>
          <h2 className="text-lg">{izbran.title}</h2>
          {dnevi.map((d, i) => (
            <div key={d.day_number} className="grid gap-2 rounded-2xl bg-card p-4 sm:grid-cols-2">
              <input className={polje} aria-label={`Naslov, ${d.day_number}. dan`} placeholder={`${d.day_number}. dan`} value={d.title} onChange={(e) => setDnevi(dnevi.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
              <select className={polje} aria-label={`Vaja, ${d.day_number}. dan`} value={d.content_id} onChange={(e) => setDnevi(dnevi.map((x, j) => (j === i ? { ...x, content_id: e.target.value } : x)))}>
                <option value="">Izberi vajo</option>
                {vsebine.map((v) => <option key={v.id} value={v.id}>{v.title}{jePripravljena(v) ? "" : " (brez posnetka)"}</option>)}
              </select>
            </div>
          ))}
          <p className="text-sm">{dnevi.every(pripravljen) ? "Program bo viden v aplikaciji." : `Manjka še: ${dnevi.filter((d) => !pripravljen(d)).length}.`}</p>
          <div className="flex gap-2"><Button className="rounded-full" disabled={dela} onClick={() => void shrani()}>Shrani</Button><Button variant="ghost" onClick={() => setIzbran(null)}>Nazaj</Button></div>
        </>
      )}
    </div>
  );
}
