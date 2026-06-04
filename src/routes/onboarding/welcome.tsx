import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { readOnboarding } from "@/lib/onboarding-store";
import { Logo } from "@/components/app/Logo";
import { Button } from "@/components/ui/button";
import { Heart, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/onboarding/welcome")({
  ssr: false,
  component: Welcome,
});

function Welcome() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [show, setShow] = useState(false);

  useEffect(() => {
    setName(readOnboarding().name ?? "");
    const t = setTimeout(() => setShow(true), 60);
    return () => clearTimeout(t);
  }, []);

  const next = () => navigate({ to: "/onboarding/reason" });

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-sage-soft/40 via-background to-background">
      {/* Calm ambient circles */}
      <span aria-hidden className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-primary/15 blur-3xl animate-pulse" />
      <span aria-hidden className="pointer-events-none absolute -right-20 bottom-20 h-80 w-80 rounded-full bg-amber-200/30 blur-3xl animate-pulse [animation-delay:1200ms]" />

      <header className="mx-auto max-w-xl px-5 py-5">
        <Logo className="h-7" />
      </header>

      <main className="relative mx-auto flex max-w-xl flex-col items-center px-6 pt-10 text-center">
        <div
          className={`relative grid h-24 w-24 place-items-center rounded-full bg-primary/15 transition-all duration-700 ${
            show ? "scale-100 opacity-100" : "scale-75 opacity-0"
          }`}
        >
          <span className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
          <Heart className="h-10 w-10 text-primary" />
        </div>

        <h1
          className={`mt-8 font-display text-4xl font-extrabold leading-tight transition-all duration-700 md:text-5xl ${
            show ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
          }`}
        >
          Lepo, da te spoznamo{name ? `, ${name}` : ""}.
        </h1>

        <p
          className={`mx-auto mt-5 max-w-md text-base leading-relaxed text-muted-foreground transition-all delay-200 duration-700 md:text-lg ${
            show ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
          }`}
        >
          Hvala, da delaš prve korake k bolj mirnemu dnevu in boljšemu duševnemu zdravju. Tu nismo, da te
          spreminjamo — samo, da ti damo prostor, ko ga potrebuješ.
        </p>

        <div
          className={`mt-10 transition-all delay-500 duration-700 ${
            show ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
          }`}
        >
          <Button
            onClick={next}
            size="lg"
            className="h-14 rounded-full bg-primary px-8 text-base font-semibold"
          >
            Začniva <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </main>
    </div>
  );
}
