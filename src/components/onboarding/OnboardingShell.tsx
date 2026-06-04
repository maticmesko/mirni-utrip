import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/app/Logo";
import { ThemeToggle } from "@/components/app/ThemeToggle";

export function OnboardingShell({
  step,
  total,
  back,
  title,
  subtitle,
  children,
}: {
  step: number;
  total: number;
  back?: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const pct = (step / total) * 100;
  return (
    <div className="min-h-screen bg-gradient-to-b from-sage-soft/30 to-background pb-16">
      <header className="mx-auto flex max-w-xl items-center justify-between px-5 py-5">
        {back ? (
          <Link
            to={back as "/onboarding"}
            className="grid h-10 w-10 place-items-center rounded-full bg-card text-foreground shadow-sm"
            aria-label="Nazaj"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
        ) : (
          <Link to="/" aria-label="Domov"><Logo className="h-7" /></Link>
        )}
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {step} / {total}
          </span>
          <ThemeToggle />
        </div>
      </header>
      <div className="mx-auto max-w-xl px-5">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      <main className="mx-auto mt-10 max-w-xl px-5">
        <h1 className="font-display text-3xl font-extrabold leading-tight md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 text-muted-foreground">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </main>
    </div>
  );
}
