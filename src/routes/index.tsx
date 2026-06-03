import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Logo } from "@/components/app/Logo";
import catMeditation from "@/assets/cat-meditation.jpg";
import catBreathing from "@/assets/cat-breathing.jpg";
import catSleep from "@/assets/cat-sleep.jpg";
import catSounds from "@/assets/cat-sounds.jpg";
import { Play, Sparkles, Moon, Wind, Heart, Brain, Sun, Lock } from "lucide-react";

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
};

const panels: Panel[] = [
  {
    key: "meditacije",
    label: "Vodene meditacije",
    bg: "linear-gradient(140deg, oklch(0.93 0.05 145), oklch(0.82 0.08 150))",
    text: "oklch(0.18 0.04 165)",
    title: "Knjižnica dobrega počutja",
    body: "Več kot 100+ vodenih meditacij v slovenščini — za stres, jutranji zagon, pomiritev ali samo zato, ker si to zaslužiš.",
    img: catMeditation,
    duration: "5:15",
    trackTitle: "Dihaj v mir",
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
    trackTitle: "Globok večerni umik",
  },
  {
    key: "dihanje",
    label: "Dihalne vaje",
    bg: "linear-gradient(140deg, oklch(0.88 0.09 85), oklch(0.74 0.13 75))",
    text: "oklch(0.22 0.05 165)",
    title: "1 minuta. Velika sprememba.",
    body: "Box dihanje, 4-7-8, kratke vaje za umiritev živčnega sistema — kjerkoli si.",
    img: catBreathing,
    duration: "1:00",
    trackTitle: "Box dihanje",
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
    trackTitle: "Gozdni dež",
  },
];

const testimonials = [
  { q: "Končno meditacije v slovenščini, ki jih razumem. Dnevni ritual je postal del mojega dneva.", a: "Ana, 34" },
  { q: "Dihalne vaje pred sestanki so mi spremenile življenje. Pet zvezdic.", a: "Matej, 41" },
  { q: "Zaspala sem prvič po mesecih. Pravljice za odrasle so zlate.", a: "Petra, 28" },
];

const faqs = [
  { q: "Koliko stane CARIFY?", a: "Brezplačni račun je vedno na voljo. Premium je 6,99 € mesečno ali 89 € enkratno za doživljenjski dostop." },
  { q: "Kaj lahko uporabljam na telefonu?", a: "Vse — CARIFY je narejen mobile-first. Vse meditacije, dihalne vaje, zvoki in dnevnik delujejo v brskalniku na telefonu." },
  { q: "Kako odpovem naročnino?", a: "Naročnino lahko kadarkoli odpoveš v svojem profilu. Premium dostop ostane do konca obračunskega obdobja." },
  { q: "Ali lahko zamenjam plačilni načrt?", a: "Da. V profilu lahko nadgradiš mesečno naročnino v doživljenjski paket ali obratno." },
  { q: "Katere plačilne metode podpirate?", a: "Vse glavne kartice (Visa, Mastercard) preko varnega Stripe plačila." },
];

function Landing() {
  const [activePanel, setActivePanel] = useState(panels[0].key);
  const current = panels.find((p) => p.key === activePanel) ?? panels[0];

  return (
    <div className="landing min-h-screen overflow-hidden">
      {/* Nav */}
      <header className="absolute top-0 left-0 right-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Logo className="h-7" />
          <nav className="hidden items-center gap-8 text-sm font-medium text-foreground/80 md:flex">
            <a href="#mood" className="hover:text-foreground">Kaj iščeš</a>
            <a href="#vsebine" className="hover:text-foreground">Vsebine</a>
            <a href="#cenik" className="hover:text-foreground">Cenik</a>
            <a href="#faq" className="hover:text-foreground">Pomoč</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/auth"><Button variant="ghost" size="sm">Prijava</Button></Link>
            <Link to="/auth"><Button size="sm" className="rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary/90">Začni brezplačno</Button></Link>
          </div>
        </div>
      </header>

      {/* Hero — soft, friendly */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28">
        <div className="blob h-72 w-72 -top-10 -left-10" style={{ background: "oklch(0.86 0.1 85)" }} />
        <div className="blob h-80 w-80 top-20 right-0" style={{ background: "oklch(0.84 0.08 150)" }} />
        <div className="blob h-64 w-64 bottom-0 left-1/3" style={{ background: "oklch(0.78 0.06 90)" }} />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1.5 text-xs font-semibold text-foreground/70 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-primary" /> Slovenska wellness aplikacija
            </span>
            <h1 className="mt-5 font-display text-5xl font-extrabold leading-[1.02] tracking-tight md:text-7xl">
              Tvoj miren <br className="hidden md:block" />
              prostor. <span className="text-primary">Vsak dan.</span>
            </h1>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">
              Meditacije, dihalne vaje, sprostitveni zvoki, spanje in dnevnik počutja — v slovenščini, kjerkoli si.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/auth">
                <Button size="lg" className="rounded-full bg-primary px-8 py-6 text-base font-semibold text-primary-foreground hover:bg-primary/90">
                  Začni brezplačno
                </Button>
              </Link>
              <span className="text-sm text-muted-foreground">Brez kartice · 7 dni Premium</span>
            </div>
          </div>

          {/* Friendly blob illustration */}
          <div className="relative mx-auto flex aspect-square w-full max-w-md items-center justify-center">
            <div className="absolute inset-6 rounded-full" style={{ background: "radial-gradient(circle at 30% 30%, oklch(0.93 0.05 145), oklch(0.62 0.08 145))" }} />
            <div className="float-slow absolute left-0 top-10 grid h-20 w-20 place-items-center rounded-full bg-white shadow-lg">
              <Moon className="h-8 w-8 text-[oklch(0.32_0.06_165)]" />
            </div>
            <div className="float-slower absolute right-2 top-0 grid h-16 w-16 place-items-center rounded-full shadow-lg" style={{ background: "oklch(0.86 0.1 85)" }}>
              <Sun className="h-6 w-6" />
            </div>
            <div className="float-slow absolute bottom-6 right-6 grid h-24 w-24 place-items-center rounded-full bg-white shadow-lg">
              <Wind className="h-9 w-9 text-primary" />
            </div>
            <div className="float-slower absolute bottom-0 left-4 grid h-16 w-16 place-items-center rounded-full shadow-lg" style={{ background: "oklch(0.93 0.05 145)" }}>
              <Heart className="h-6 w-6 text-primary" />
            </div>
            {/* Cute blob face */}
            <div className="relative grid h-44 w-44 place-items-center rounded-full bg-white/30 backdrop-blur breathe">
              <div className="grid h-28 w-28 place-items-center rounded-full bg-white shadow-xl">
                <div className="flex gap-3">
                  <span className="block h-2 w-2 rounded-full bg-foreground" />
                  <span className="block h-2 w-2 rounded-full bg-foreground" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pill-tabbed feature panels — Headspace style */}
      <section id="vsebine" className="py-16">
        <div className="mx-auto max-w-7xl px-6">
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
                <div className="float-slow relative mx-auto aspect-[3/4] w-full max-w-xs overflow-hidden rounded-3xl shadow-2xl">
                  <img src={current.img} alt={current.title} loading="lazy" className="h-full w-full object-cover" />
                  <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/90 p-3 backdrop-blur">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-foreground text-background">
                        <Play className="h-4 w-4 fill-current" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-foreground">{current.trackTitle}</p>
                        <div className="mt-1 h-1 rounded-full bg-foreground/10">
                          <div className="h-1 w-1/3 rounded-full bg-foreground/60" />
                        </div>
                      </div>
                      <span className="text-[10px] font-semibold text-foreground/70">{current.duration}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="order-1 md:order-2">
                <h2 className="font-display text-4xl font-extrabold leading-tight md:text-5xl">{current.title}</h2>
                <p className="mt-5 max-w-md text-base md:text-lg" style={{ color: current.text, opacity: 0.85 }}>{current.body}</p>
                <div className="mt-8">
                  <Link to="/auth">
                    <Button size="lg" className="rounded-full bg-white px-7 py-5 text-sm font-semibold text-foreground hover:bg-white/90">
                      Raziskuj knjižnico
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mood picker — brand-tinted */}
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
                  to="/auth"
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

      {/* Library preview — Headspace big cards */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl">
          <div className="px-6 text-center">
            <h2 className="dot-title text-3xl font-bold md:text-5xl">Raziščite knjižnico</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Sveže vsebine vsak teden. Za vsak dan, za vsako razpoloženje.
            </p>
          </div>
          <div className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-6 md:justify-center md:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {[
              { title: "Spoznaj Mir", body: "Personalizirana priporočila", tag: "Novo", cls: "tile-2" },
              { title: "Pomiri večer", body: "Pomagaj si zaspati", tag: "Trending", cls: "tile-4" },
              { title: "Družinska zbirka", body: "Skupne vaje s otroki", tag: "Priljubljeno", cls: "tile-3" },
              { title: "Brez panike", body: "Orodja za stresne dni", tag: "Trending", cls: "tile-1" },
            ].map((card) => (
              <Link
                to="/auth"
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

      {/* Testimonials — playful blob doodles */}
      <section className="relative py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="relative text-center">
            <span className="float-slow absolute -top-2 left-4 grid h-12 w-12 place-items-center rounded-full" style={{ background: "oklch(0.86 0.1 85)" }}>
              <Sun className="h-5 w-5 text-foreground" />
            </span>
            <span className="float-slower absolute right-6 top-4 grid h-12 w-12 place-items-center rounded-full" style={{ background: "oklch(0.93 0.05 145)" }}>
              <Heart className="h-5 w-5 text-primary" />
            </span>
            <h2 className="mx-auto max-w-3xl font-display text-4xl font-extrabold md:text-5xl">
              Člani CARIFY živijo bolj <span className="text-primary">mirne</span> dni
            </h2>
          </div>
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.q} className="rounded-3xl bg-card p-7 shadow-sm">
                <p className="text-base leading-relaxed text-foreground">&ldquo;{t.q}&rdquo;</p>
                <p className="mt-5 text-sm font-semibold text-muted-foreground">{t.a}</p>
              </div>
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
      <section id="cenik" className="px-6 py-16">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-[2rem] bg-primary p-10 text-primary-foreground md:flex-row md:items-center md:p-14">
          <h2 className="font-display text-3xl font-extrabold md:text-4xl">
            Neomejen dostop do CARIFY Premium
          </h2>
          <Link to="/auth">
            <Button size="lg" className="rounded-full bg-white px-8 py-6 text-base font-semibold text-foreground hover:bg-white/90">
              Izberi naročnino
            </Button>
          </Link>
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
              <li><Link to="/auth" className="hover:text-foreground">Registracija</Link></li>
              <li><a href="#cenik" className="hover:text-foreground">Cenik</a></li>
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
