import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Logo } from "@/components/app/Logo";
import { ThemeToggle } from "@/components/app/ThemeToggle";
import { PricingCards } from "@/components/landing/PricingCards";
import { PreviewPlayer, BreathingPreview } from "@/components/landing/PreviewPlayer";
import { captureLead } from "@/lib/leads.functions";
import { writeOnboarding } from "@/lib/onboarding-store";
import catMeditation from "@/assets/cat-meditation.jpg";
import catBreathing from "@/assets/cat-breathing.jpg";
import catSleep from "@/assets/cat-sleep.jpg";
import catSounds from "@/assets/cat-sounds.jpg";
import avatarAna from "@/assets/avatar-ana.jpg";
import avatarMatej from "@/assets/avatar-matej.jpg";
import avatarPetra from "@/assets/avatar-petra.jpg";
import { Play, Sparkles, Moon, Wind, Heart, Brain, Sun, Lock, ArrowRight, Check, Star, Download, Timer, Users } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CARIFY — Tvoj miren prostor za vsak dan" },
      { name: "description", content: "Slovenska wellness aplikacija za meditacije, dihalne vaje, spanje, sprostitvene zvoke in dnevnik počutja." },
      { property: "og:title", content: "CARIFY — Tvoj miren prostor za vsak dan" },
      { property: "og:description", content: "Meditacije, dihalne vaje, spanje, dnevnik počutja in vsakodnevna skrb zase." },
    ],
  }),
  component: Landing,
});

const moods = [
  { label: "Manj stresa", icon: Sparkles, cls: "tile-1" },
  { label: "Boljši spanec", icon: Moon, cls: "tile-4" },
  { label: "Pomiri tesnobo", icon: Wind, cls: "tile-3" },
  { label: "Več energije", icon: Sun, cls: "tile-2" },
  { label: "Fokus & mir", icon: Brain, cls: "tile-6" },
  { label: "Skrb zase", icon: Heart, cls: "tile-5" },
];

type Panel = {
  key: string;
  label: string;
  bg: string;
  text: string;
  title: string;
  body: string;
  img: string;
  duration: string;
  trackTitle: string;
  kind: "audio" | "breath";
};

const panels: Panel[] = [
  {
    key: "meditacije",
    label: "Vodene meditacije",
    bg: "linear-gradient(140deg, oklch(0.93 0.05 145), oklch(0.82 0.08 150))",
    text: "oklch(0.18 0.04 165)",
    title: "Knjižnica dobrega počutja",
    body: "Več kot 100+ vodenih meditacij v slovenščini — za stres, jutranji zagon ali samo zato, ker si to zaslužiš.",
    img: catMeditation,
    duration: "5:15",
    trackTitle: "Dihaj v mir — preview",
    kind: "audio",
  },
  {
    key: "spanje",
    label: "Boljši spanec",
    bg: "linear-gradient(140deg, oklch(0.32 0.06 165), oklch(0.16 0.035 165))",
    text: "oklch(0.96 0.05 85)",
    title: "Mirnejše noči",
    body: "Pravljice za odrasle, zvoki dežja in vodeni spalni rituali — vse, kar potrebuješ, da zaspiš lažje.",
    img: catSleep,
    duration: "10:00",
    trackTitle: "Globok večerni umik — preview",
    kind: "audio",
  },
  {
    key: "dihanje",
    label: "Dihalne vaje",
    bg: "linear-gradient(140deg, oklch(0.88 0.09 85), oklch(0.74 0.13 75))",
    text: "oklch(0.22 0.05 165)",
    title: "1 minuta. Velika sprememba.",
    body: "Box dihanje, 4-7-8, kratke vaje za umiritev živčnega sistema — kjerkoli si. Preizkusi takoj.",
    img: catBreathing,
    duration: "1:00",
    trackTitle: "Box dihanje",
    kind: "breath",
  },
  {
    key: "zvoki",
    label: "Sprostitveni zvoki",
    bg: "linear-gradient(140deg, oklch(0.55 0.1 150), oklch(0.36 0.08 150))",
    text: "oklch(0.97 0.05 85)",
    title: "Naravna ambient",
    body: "Gozd, dež, ocean, beli šum. Pusti vklopljeno med delom, branjem ali pred spanjem.",
    img: catSounds,
    duration: "∞",
    trackTitle: "Gozdni dež — preview",
    kind: "audio",
  },
];

const testimonials = [
  {
    q: "Končno meditacije v slovenščini, ki jih razumem. Dnevni ritual je postal del mojega dneva.",
    name: "Ana K.",
    role: "34, Ljubljana",
    img: avatarAna,
    accent: "linear-gradient(140deg, oklch(0.93 0.05 145), oklch(0.82 0.08 150))",
  },
  {
    q: "Dihalne vaje pred sestanki so mi spremenile življenje. Pet zvezdic.",
    name: "Matej P.",
    role: "41, Maribor",
    img: avatarMatej,
    accent: "linear-gradient(140deg, oklch(0.88 0.09 85), oklch(0.74 0.13 75))",
  },
  {
    q: "Zaspala sem prvič po mesecih. Pravljice za odrasle so zlate.",
    name: "Petra R.",
    role: "28, Koper",
    img: avatarPetra,
    accent: "linear-gradient(140deg, oklch(0.55 0.1 150), oklch(0.36 0.08 150))",
  },
];

const socialStats = [
  { icon: Star, value: "4.9", label: "Ocena uporabnikov" },
  { icon: Download, value: "25K+", label: "Prenosov" },
  { icon: Timer, value: "1.2M+", label: "Minut meditacije" },
  { icon: Users, value: "8.500+", label: "Aktivnih članov" },
];

const faqs = [
  { q: "Koliko stane CARIFY?", a: "Brezplačni račun je vedno na voljo. Premium je 6,99 € mesečno ali 89 € enkratno za doživljenjski dostop." },
  { q: "Kaj lahko uporabljam na telefonu?", a: "Vse — CARIFY je narejen mobile-first. Vse meditacije, dihalne vaje, zvoki in dnevnik delujejo v brskalniku na telefonu." },
  { q: "Kako odpovem naročnino?", a: "Naročnino lahko kadarkoli odpoveš v svojem profilu. Premium dostop ostane do konca obračunskega obdobja." },
  { q: "Ali lahko zamenjam plačilni načrt?", a: "Da. V profilu lahko nadgradiš mesečno naročnino v doživljenjski paket ali obratno." },
  { q: "Katere plačilne metode podpirate?", a: "Vse glavne kartice (Visa, Mastercard) preko varnega Stripe plačila." },
];

function EmailCapture({ source = "hero" }: { source?: string }) {
  const navigate = useNavigate();
  const capture = useServerFn(captureLead);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    const res = await capture({ data: { email, source } }).catch(() => ({ ok: false, error: "network" }));
    setLoading(false);
    if (!res.ok) {
      toast.error("Email ni veljaven. Poskusi znova.");
      return;
    }
    writeOnboarding({ email: email.trim().toLowerCase() });
    navigate({ to: "/onboarding" });
  };

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
      <Input
        type="email"
        required
        placeholder="tvoj@email.si"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="h-12 flex-1 rounded-full border-2 bg-card px-5 text-base"
      />
      <Button
        type="submit"
        disabled={loading}
        size="lg"
        className="h-12 rounded-full bg-primary px-6 text-base font-semibold text-primary-foreground hover:bg-primary/90"
      >
        {loading ? "…" : "Začni brezplačno"}
        <ArrowRight className="ml-1 h-4 w-4" />
      </Button>
    </form>
  );
}

function StartDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" className="rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90 md:px-5 md:text-sm">Začni</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Dobrodošel/a v CARIFY</DialogTitle>
          <DialogDescription>Imaš že račun ali si nov/a tukaj?</DialogDescription>
        </DialogHeader>
        <div className="mt-4 flex flex-col gap-3">
          <Link to="/onboarding">
            <Button size="lg" className="w-full rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
              Registracija — začni brezplačno
            </Button>
          </Link>
          <Link to="/auth">
            <Button size="lg" variant="outline" className="w-full rounded-full">
              Prijava
            </Button>
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Landing() {
  const navigate = useNavigate();
  const [activePanel, setActivePanel] = useState(panels[0].key);
  const current = panels.find((p) => p.key === activePanel) ?? panels[0];

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/app", replace: true });
    });
  }, [navigate]);

  return (
    <div className="landing min-h-screen overflow-hidden">
      {/* Nav */}
      <header className="absolute top-0 left-0 right-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6 md:py-5">
          <Logo className="h-7" />
          <nav className="hidden items-center gap-8 text-sm font-medium text-foreground/80 md:flex">
            <a href="#vsebine" className="hover:text-foreground">Vsebine</a>
            <a href="#mood" className="hover:text-foreground">Kaj iščeš</a>
            <a href="#cenik" className="hover:text-foreground">Paketi</a>
            <a href="#faq" className="hover:text-foreground">Pomoč</a>
          </nav>
          <div className="flex items-center gap-1.5 md:gap-2">
            <ThemeToggle className="h-8 w-8 shadow-none md:h-9 md:w-9" />
            <Link to="/auth" className="hidden sm:inline"><Button variant="ghost" size="sm">Prijava</Button></Link>
            <StartDialog />
          </div>
        </div>
      </header>

      {/* Hero — clean, no blob */}
      <section className="relative pt-32 pb-16 md:pt-40 md:pb-20">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-card/80 px-4 py-1.5 text-xs font-semibold text-foreground/70 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-primary" /> Slovenska wellness aplikacija
          </span>
          <h1 className="mt-5 font-display text-5xl font-extrabold leading-[1.02] tracking-tight md:text-7xl">
            Tvoj miren prostor. <span className="text-primary">Vsak dan.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
            Meditacije, dihalne vaje, sprostitveni zvoki, spanje in dnevnik počutja — v slovenščini, kjerkoli si.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3">
            <EmailCapture source="hero" />
            <span className="text-xs text-muted-foreground">Brez kartice · Začni v 60 sekundah</span>
          </div>

          {/* Stat strip */}
          <div className="mx-auto mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm">
            <span className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> 100+ meditacij</span>
            <span className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> 50+ dihalnih vaj</span>
            <span className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> Zvoki, spanje, dnevnik</span>
          </div>
        </div>
      </section>

      {/* Pill-tabbed feature panels with FUNCTIONAL preview */}
      <section id="vsebine" className="py-12">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-6">
            <h2 className="dot-title text-3xl font-bold md:text-4xl">Poslušaj preview takoj</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Preden se odločiš — preizkusi 30-sekundni vzorec katere koli kategorije.
            </p>
          </div>

          <div className="flex flex-nowrap gap-3 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:justify-center md:flex-wrap">
            {panels.map((p) => (
              <button
                key={p.key}
                type="button"
                className="pill-tab"
                data-active={activePanel === p.key}
                onClick={() => setActivePanel(p.key)}
              >
                <span className="pill-dot" />
                {p.label}
              </button>
            ))}
          </div>

          <div
            className="relative mt-8 overflow-hidden rounded-[2rem] p-8 md:p-14"
            style={{ background: current.bg, color: current.text }}
          >
            <div className="grid items-center gap-10 md:grid-cols-2">
              <div className="relative order-2 md:order-1">
                <div className="relative mx-auto aspect-[3/4] w-full max-w-xs overflow-hidden rounded-3xl shadow-2xl">
                  <img src={current.img} alt={current.title} loading="lazy" className="h-full w-full object-cover" />
                  <div className="absolute inset-x-4 bottom-4">
                    {current.kind === "audio" ? (
                      <PreviewPlayer title={current.trackTitle} duration={current.duration} />
                    ) : (
                      <BreathingPreview />
                    )}
                  </div>
                </div>
              </div>
              <div className="order-1 md:order-2">
                <h2 className="font-display text-4xl font-extrabold leading-tight md:text-5xl">{current.title}</h2>
                <p className="mt-5 max-w-md text-base md:text-lg" style={{ color: current.text, opacity: 0.85 }}>{current.body}</p>
                <div className="mt-8">
                  <Link to="/onboarding">
                    <Button size="lg" className="rounded-full bg-white px-7 py-5 text-sm font-semibold text-foreground hover:bg-white/90">
                      Raziskuj polno knjižnico
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mood picker */}
      <section id="mood" className="py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center">
            <h2 className="dot-title text-3xl font-bold md:text-5xl">Kaj danes iščeš?</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Izberi občutek — predlagamo vaje, ki ti najbolj ustrezajo.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3">
            {moods.map((m) => {
              const Icon = m.icon;
              return (
                <Link
                  key={m.label}
                  to="/onboarding"
                  className={`group relative flex aspect-[5/4] flex-col justify-between overflow-hidden rounded-3xl p-5 shadow-sm transition-transform hover:-translate-y-1 ${m.cls}`}
                >
                  <Icon className="h-7 w-7 opacity-90" />
                  <div className="flex items-end justify-between">
                    <span className="font-display text-lg font-bold leading-tight md:text-xl">{m.label}</span>
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-black/15 transition-colors group-hover:bg-black/25">
                      <Play className="h-4 w-4 fill-current" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Library preview */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl">
          <div className="px-6 text-center">
            <h2 className="dot-title text-3xl font-bold md:text-5xl">Kaj te čaka v knjižnici</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Sveže vsebine vsak teden. Za vsak dan, za vsako razpoloženje.
            </p>
          </div>
          <div className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-6 md:justify-center md:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {[
              { title: "Spoznaj Mir", body: "Personalizirana priporočila", tag: "Novo", cls: "tile-2" },
              { title: "Pomiri večer", body: "Pomagaj si zaspati", tag: "Trending", cls: "tile-4" },
              { title: "Družinska zbirka", body: "Skupne vaje z otroki", tag: "Priljubljeno", cls: "tile-3" },
              { title: "Brez panike", body: "Orodja za stresne dni", tag: "Trending", cls: "tile-1" },
            ].map((card) => (
              <Link
                to="/onboarding"
                key={card.title}
                className={`group relative flex aspect-[3/4] w-[240px] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-3xl p-6 shadow-sm transition-transform hover:-translate-y-1 md:w-[260px] ${card.cls}`}
              >
                <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold tracking-wide text-foreground">
                  {card.tag}
                </span>
                <span className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-black/15">
                  <Lock className="h-3.5 w-3.5" />
                </span>
                <h3 className="font-display text-2xl font-extrabold leading-tight">{card.title}</h3>
                <p className="mt-1 text-sm opacity-80">{card.body}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="cenik" className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center">
            <h2 className="dot-title font-display text-3xl font-extrabold md:text-5xl">Preprost dostop. Tvoj tempo.</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Začni brezplačno. Nadgradi, ko boš pripravljen/a.
            </p>
          </div>
          <div className="mt-12">
            <PricingCards />
          </div>
          <p className="mt-8 text-center text-xs text-muted-foreground">
            Plačila varno preko Stripe · Odpoveš lahko kadarkoli
          </p>
        </div>
      </section>

      {/* Social proof — stats strip */}
      <section className="py-12">
        <div className="mx-auto max-w-6xl px-6">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary/15 via-card to-card p-8 shadow-sm md:p-12">
            <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
              <div className="flex -space-x-3">
                {testimonials.map((t) => (
                  <img
                    key={t.name}
                    src={t.img}
                    alt={t.name}
                    loading="lazy"
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-full border-2 border-background object-cover"
                  />
                ))}
              </div>
              <span className="rounded-full bg-background/80 px-4 py-1.5 text-xs font-semibold text-foreground backdrop-blur">
                8.500+ ljudi že meditira s CARIFY
              </span>
            </div>
            <div className="grid grid-cols-2 gap-6 text-center md:grid-cols-4">
              {socialStats.map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.label} className="flex flex-col items-center gap-1">
                    <Icon className="h-5 w-5 text-primary" />
                    <span className="font-display text-3xl font-extrabold md:text-4xl">{s.value}</span>
                    <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials — editorial style with avatars */}
      <section className="relative py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center">
            <h2 className="mx-auto max-w-3xl font-display text-4xl font-extrabold md:text-5xl">
              Člani CARIFY živijo bolj <span className="text-primary">mirne</span> dni
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Resnične zgodbe iz naše skupnosti.
            </p>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <figure
                key={t.name}
                className={`card-anim group relative flex flex-col overflow-hidden rounded-3xl bg-card p-7 shadow-sm ${
                  i === 1 ? "md:-translate-y-3" : ""
                }`}
              >
                <span
                  aria-hidden
                  className="absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-60 blur-2xl"
                  style={{ background: t.accent }}
                />
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: 5 }).map((_, k) => (
                    <Star key={k} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <blockquote className="relative mt-4 text-lg leading-relaxed text-foreground">
                  <span className="absolute -left-1 -top-3 font-display text-5xl leading-none text-primary/30">&ldquo;</span>
                  <p className="relative">{t.q}</p>
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-border/60 pt-5">
                  <img
                    src={t.img}
                    alt={t.name}
                    loading="lazy"
                    width={48}
                    height={48}
                    className="h-12 w-12 rounded-full object-cover ring-2 ring-background"
                  />
                  <div>
                    <div className="font-display text-sm font-bold">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.role}</div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20">
        <div className="mx-auto max-w-3xl px-6">
          <div className="text-center">
            <h2 className="dot-title text-3xl font-bold md:text-5xl">Pogosta vprašanja</h2>
          </div>
          <Accordion type="single" collapsible className="mt-12 space-y-3">
            {faqs.map((f, i) => (
              <AccordionItem
                key={i}
                value={`f${i}`}
                className="rounded-2xl border border-border bg-card px-5 data-[state=open]:border-primary/40"
              >
                <AccordionTrigger className="text-left text-base font-semibold hover:no-underline">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA band */}
      <section className="px-6 py-16">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-[2rem] bg-primary p-10 text-primary-foreground md:flex-row md:items-center md:p-14">
          <div>
            <h2 className="font-display text-3xl font-extrabold md:text-4xl">
              Začni z mirom danes.
            </h2>
            <p className="mt-2 max-w-md opacity-90">Vpiši email — v 60 sekundah dobiš svoj prilagojen načrt.</p>
          </div>
          <EmailCapture source="cta-band" />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-4">
          <div>
            <Logo className="h-7" />
            <p className="mt-5 max-w-xs text-sm text-muted-foreground">
              Slovenska wellness aplikacija za vsakdanjo skrb zase. Meditacije, dihanje, spanje in dnevnik.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">Vsebine</h4>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li><a href="#vsebine" className="hover:text-foreground">Meditacije</a></li>
              <li><a href="#vsebine" className="hover:text-foreground">Dihalne vaje</a></li>
              <li><a href="#vsebine" className="hover:text-foreground">Spanje</a></li>
              <li><a href="#vsebine" className="hover:text-foreground">Zvoki</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">Račun</h4>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li><Link to="/auth" className="hover:text-foreground">Prijava</Link></li>
              <li><Link to="/onboarding" className="hover:text-foreground">Začni brezplačno</Link></li>
              <li><a href="#cenik" className="hover:text-foreground">Paketi</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">Pomoč</h4>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li><a href="#faq" className="hover:text-foreground">Pogosta vprašanja</a></li>
              <li><a href="mailto:hello@carify.app" className="hover:text-foreground">hello@carify.app</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border/60">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-xs text-muted-foreground">
            <span>© {new Date().getFullYear()} CARIFY</span>
            <span>Naredi današnji dan malo lažji.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
