import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { baza } from "../podatki";

type M = { id: string; rating: number; comment: string | null; display_name: string | null; place: string | null; consent_public: boolean; approved: boolean };

export function MnenjaAdmin() {
  const [m, setM] = useState<M[] | null>(null);
  const nalozi = async () => {
    const { data, error } = await baza.from("reviews").select("*").order("created_at", { ascending: false }).limit(200);
    if (error) toast.error("Mnenj ni bilo mogoče naložiti.");
    setM((data ?? []) as M[]);
  };
  useEffect(() => void nalozi(), []);
  const preklopi = async (x: M) => {
    const { error } = await baza.from("reviews").update({ approved: !x.approved }).eq("id", x.id);
    if (error) return void toast.error("Ni uspelo. Poskusi znova.");
    void nalozi();
  };
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Na prvi strani se pokažejo, ko odobriš vsaj tri mnenja. Povprečna ocena se pokaže po desetih odobrenih ocenah, vanjo gredo samo odobrene.</p>
      {m?.length === 0 && <p>Mnenj še ni.</p>}
      {m?.map((x) => (
        <div key={x.id} className="flex items-center justify-between gap-4 rounded-2xl bg-card p-4">
          <div><p className="font-medium">{x.rating} od 5{x.display_name ? `, ${x.display_name}` : ""}{x.place ? `, ${x.place}` : ""}</p><p className="text-sm">{x.comment ?? "Brez besedila."}</p>{!x.consent_public && <p className="text-sm text-muted-foreground">Brez dovoljenja za objavo.</p>}</div>
          {x.consent_public && <Button className="rounded-full" onClick={() => void preklopi(x)}>{x.approved ? "Umakni" : "Odobri"}</Button>}
        </div>
      ))}
    </div>
  );
}
