import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { seznamNakupov, type Nakup } from "@/lib/placila.functions";

export function PlacilaAdmin() {
  const [s, setS] = useState<Nakup[] | null>(null);
  const nakupi = useServerFn(seznamNakupov);
  useEffect(() => void nakupi().then(setS).catch(() => toast.error("Nakupov ni bilo mogoče naložiti.")), [nakupi]);
  const dan = (d: string | null) => (d ? new Date(d).toLocaleDateString("sl-SI") : "");
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Nakupi in zahteve za odstop. Denar vrneš v Stripu: poišči stranko in pri plačilu izberi vračilo. Pri mesečni naročnini jo tam tudi takoj prekini.</p>
      {s?.length === 0 && <p>Nakupov še ni.</p>}
      {s?.map((x) => (
        <div key={x.id} className="rounded-2xl bg-card p-4">
          <p className="font-medium">{x.plan_type === "lifetime" ? "Doživljenjsko" : "Premium"}, {dan(x.purchased_at)}</p>
          <p className="text-sm text-muted-foreground">{x.stripe_customer_id ?? "Dodeljeno ročno"}</p>
          {x.withdrawal_requested_at && <p className="text-sm font-medium text-destructive">Odstop od nakupa, zahtevan {dan(x.withdrawal_requested_at)}</p>}
        </div>
      ))}
    </div>
  );
}
