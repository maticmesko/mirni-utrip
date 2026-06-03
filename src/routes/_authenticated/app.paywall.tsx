import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Check, Crown, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_authenticated/app/paywall")({
  component: Paywall,
});

const features = [
  "Vse vodene meditacije v slovenščini",
  "Vse dihalne vaje in programi",
  "Knjižnica sprostitvenih zvokov",
  "Vsebine za boljši spanec",
  "Dnevnik počutja brez omejitev",
  "Brez oglasov, kjerkoli, kadarkoli",
];

function Paywall() {
  return (
    <div className="mx-auto max-w-2xl px-5 pt-6 pb-10">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-sage to-primary p-7 text-primary-foreground">
        <Crown className="h-8 w-8" />
        <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight">
          Odkleni vse, kar CARIFY ponuja
        </h1>
        <p className="mt-2 text-sm opacity-90">
          Polna knjižnica meditacij, dihalnih vaj, programov in zvokov.
        </p>
      </div>

      <ul className="mt-6 space-y-3 rounded-3xl bg-card p-5 shadow-sm">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-3 text-sm">
            <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-3">
        <button className="rounded-3xl border-2 border-primary bg-card p-5 text-left shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Najbolj priljubljeno</p>
              <h3 className="mt-1 font-display text-xl font-bold">Premium mesečno</h3>
              <p className="text-sm text-muted-foreground">Odpoveš lahko kadarkoli</p>
            </div>
            <div className="text-right">
              <p className="font-display text-3xl font-extrabold">6,99 €</p>
              <p className="text-xs text-muted-foreground">/ mesec</p>
            </div>
          </div>
        </button>

        <button className="rounded-3xl bg-card p-5 text-left shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gold">Najboljša vrednost</p>
              <h3 className="mt-1 font-display text-xl font-bold">Doživljenjski dostop</h3>
              <p className="text-sm text-muted-foreground">Plačaš enkrat, uživaš za vedno</p>
            </div>
            <div className="text-right">
              <p className="font-display text-3xl font-extrabold">89 €</p>
              <p className="text-xs text-muted-foreground">enkrat</p>
            </div>
          </div>
        </button>
      </div>

      <Button size="lg" className="mt-6 w-full rounded-full bg-primary py-6 text-base font-semibold">
        <Sparkles className="mr-2 h-4 w-4" /> Začni Premium
      </Button>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Plačilo se obdela varno preko Stripe (povezava se nastavi v naslednjem koraku).
      </p>

      <Link to="/app" className="mt-6 block text-center text-sm font-semibold text-muted-foreground hover:text-foreground">
        Nadaljuj z brezplačnim računom
      </Link>
    </div>
  );
}
