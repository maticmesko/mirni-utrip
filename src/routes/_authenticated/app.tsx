import { createFileRoute } from "@tanstack/react-router";
import { Logo } from "@/components/app/Logo";

export const Route = createFileRoute("/_authenticated/app")({
  component: AppHome,
});

function AppHome() {
  return (
    <div className="mx-auto max-w-2xl px-5 pt-8">
      <header className="flex items-center justify-between">
        <Logo className="h-7" />
      </header>
      <h1 className="mt-6 font-display text-3xl font-bold">Dober dan 👋</h1>
      <p className="mt-1 text-muted-foreground">Kako si danes?</p>

      <div className="mt-8 rounded-3xl bg-gradient-to-br from-primary to-sage p-6 text-primary-foreground">
        <p className="text-xs font-semibold uppercase tracking-wider opacity-80">Začni dan</p>
        <h2 className="mt-2 font-display text-xl font-bold">3-minutno umiritveno dihanje</h2>
        <p className="mt-1 text-sm opacity-90">Kratka tehnika za hiter reset.</p>
      </div>

      <h3 className="mt-8 font-display text-lg font-semibold">Za danes</h3>
      <p className="mt-2 text-sm text-muted-foreground">
        Knjižnica, dnevnik in zvoki bodo na voljo v naslednjem koraku gradnje.
      </p>
    </div>
  );
}
