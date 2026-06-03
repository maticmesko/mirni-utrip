import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Logo } from "@/components/app/Logo";
import heroCollage from "@/assets/hero-collage.jpg";
import catMeditation from "@/assets/cat-meditation.jpg";
import catBreathing from "@/assets/cat-breathing.jpg";
import catSleep from "@/assets/cat-sleep.jpg";
import catSounds from "@/assets/cat-sounds.jpg";
import { Lock, Play, Sparkles, Moon, Wind, Heart, Brain, Sun } from "lucide-react";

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
  { label: "Manj stresa", icon: Sparkles, tile: "bg-gradient-to-br from-[#f7c948] to-[#e89b3a] text-[#3a2a10]" },
  { label: "Boljši spanec", icon: Moon, tile: "bg-gradient-to-br from-[#a78bfa] to-[#6d5fc7] text-white" },
  { label: "Pomiri tesnobo", icon: Wind, tile: "bg-gradient-to-br from-[#5cbdb9] to-[#2d8a9e] text-white" },
  { label: "Več energije", icon: Sun, tile: "bg-gradient-to-br from-[#ff8a5b] to-[#e85d3a] text-white" },
  { label: "Fokus & mir", icon: Brain, tile: "bg-gradient-to-br from-[#7d9b76] to-[#4a6741] text-white" },
  { label: "Skrb zase", icon: Heart, tile: "bg-gradient-to-br from-[#f8a8b8] to-[#c45c7c] text-white" },
];

const featured = [
  { title: "Jutranji reset", duration: "5 min", tag: "MEDITACIJA", img: catMeditation },
  { title: "Box dihanje", duration: "3 min", tag: "DIHANJE", img: catBreathing },
  { title: "Globok spanec", duration: "20 min", tag: "SPANJE", img: catSleep },
  { title: "Gozdni dež", duration: "∞", tag: "ZVOKI", img: catSounds },
  { title: "Hvaležnost", duration: "7 min", tag: "DNEVNIK", img: catMeditation },
  { title: "Pomiritev v 1 min", duration: "1 min", tag: "DIHANJE", img: catBreathing },
];

const cats = [
  { img: catMeditation, title: "Meditacije", tag: "UMIRJANJE" },
  { img: catBreathing, title: "Dihalne vaje", tag: "DIHANJE" },
  { img: catSleep, title: "Spanje", tag: "POČITEK" },
  { img: catSounds, title: "Zvoki narave", tag: "AMBIENT" },
];

const faqs = [
  { q: "Koliko stane CARIFY?", a: "Brezplačni račun je vedno na voljo. Premium je 6,99 € mesečno ali 89 € enkratno za doživljenjski dostop." },
  { q: "Kaj lahko uporabljam na telefonu?", a: "Vse — CARIFY je narejen mobile-first. Vse meditacije, dihalne vaje, zvoki in dnevnik delujejo v brskalniku na telefonu." },
  { q: "Kako odpovem naročnino?", a: "Naročnino lahko kadarkoli odpoveš v svojem profilu. Premium dostop ostane do konca obračunskega obdobja." },
  { q: "Ali lahko zamenjam plačilni načrt?", a: "Da. V profilu lahko nadgradiš mesečno naročnino v doživljenjski paket ali obratno." },
  { q: "Katere plačilne metode podpirate?", a: "Vse glavne kartice (Visa, Mastercard) preko varnega Stripe plačila." },
];

function Landing() {
  return (
    <div className="landing min-h-screen">
      {/* Nav */}
      <header className="absolute top-0 left-0 right-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Logo variant="inverse" className="h-7" />
          <nav className="hidden items-center gap-8 text-sm font-medium text-foreground/85 md:flex">
            <a href="#mood" className="hover:text-foreground">Kaj iščeš</a>
            <a href="#vsebine" className="hover:text-foreground">Vsebine</a>
            <a href="#cenik" className="hover:text-foreground">Cenik</a>
            <a href="#faq" className="hover:text-foreground">Pomoč</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/auth"><Button variant="ghost" size="sm" className="text-foreground hover:bg-white/10 hover:text-foreground">Prijava</Button></Link>
            <Link to="/auth"><Button size="sm" className="rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary/90">Začni</Button></Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <img src={heroCollage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-night-deep/80 via-night-deep/85 to-night-deep" />
        <div className="relative mx-auto max-w-5xl px-6 pt-36 pb-24 text-center md:pt-44 md:pb-28">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-foreground/80 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-primary" /> Slovenska wellness aplikacija
          </span>
          <h1 className="mt-6 font-display text-5xl font-extrabold leading-[1.05] tracking-tight md:text-7xl">
            Tvoj miren prostor.<br />
            <span className="text-primary">Vsak dan.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base text-muted-foreground md:text-lg">
            Meditacije, dihalne vaje, sprostitveni zvoki, spanje in dnevnik počutja — v slovenščini, kjerkoli si.
          </p>
          <div className="mt-10 flex flex-col items-center gap-3">
            <Link to="/auth">
              <Button size="lg" className="rounded-full bg-primary px-10 py-6 text-base font-semibold text-primary-foreground hover:bg-primary/90">
                Začni brezplačno
              </Button>
            </Link>
            <p className="text-sm text-muted-foreground">Brez kartice · 7 dni Premium</p>
          </div>
        </div>
      </section>

      {/* Mood picker — Headspace style */}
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
                  className={`group relative flex aspect-[5/4] flex-col justify-between overflow-hidden rounded-3xl p-5 transition-transform hover:-translate-y-1 ${m.tile}`}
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

      {/* Featured rail — Voyo style */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-end justify-between px-6">
            <div>
              <h2 className="dot-title text-2xl font-bold md:text-4xl">Priljubljeno ta teden</h2>
              <p className="mt-2 text-muted-foreground">Najbolj poslušane seje članov CARIFY.</p>
            </div>
            <Link to="/auth" className="hidden text-sm font-semibold text-primary hover:underline md:inline">Glej vse →</Link>
          </div>
          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {featured.map((f, i) => (
              <Link
                to="/auth"
                key={f.title}
                className="group relative w-[220px] shrink-0 snap-start overflow-hidden rounded-2xl md:w-[260px]"
              >
                <div className="relative aspect-[3/4] overflow-hidden">
                  <img src={f.img} alt={f.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-night-deep via-night-deep/20 to-transparent" />
                  <div className="absolute left-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-black/40 backdrop-blur">
                    <span className="text-sm font-bold text-white">{i + 1}</span>
                  </div>
                  <div className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-white/15 backdrop-blur">
                    <Lock className="h-3.5 w-3.5" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-[10px] font-semibold tracking-[0.15em] text-primary">{f.tag} · {f.duration}</p>
                  <h3 className="mt-1 text-lg font-bold">{f.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categories grid */}
      <section id="vsebine" className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center">
            <h2 className="dot-title text-3xl font-bold md:text-5xl">Vse, kar potrebuješ za miren dan</h2>
            <p className="mx-auto mt-5 max-w-2xl text-muted-foreground">
              Vodene meditacije, dihalne tehnike, ambientalni zvoki in podpora za boljši spanec.
            </p>
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cats.map((c) => (
              <div key={c.title} className="group relative overflow-hidden rounded-3xl">
                <img src={c.img} alt={c.title} loading="lazy" className="aspect-[3/4] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-night-deep via-night-deep/30 to-transparent" />
                <div className="absolute left-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 backdrop-blur">
                  <Lock className="h-4 w-4 text-white" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h3 className="text-xl font-bold">{c.title}</h3>
                  <p className="mt-1 text-xs font-semibold tracking-[0.12em] text-muted-foreground">{c.tag}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Promise band */}
      <section className="py-20">
        <div className="mx-auto grid max-w-5xl gap-6 px-6 md:grid-cols-3">
          {[
            { t: "V slovenščini", d: "Vse vsebine, navodila in podpora v maternem jeziku." },
            { t: "Brez aplikacije", d: "Deluje v brskalniku na telefonu, tablici in računalniku." },
            { t: "Začni v 1 minuti", d: "Brez kartice, brez zapletov. Samo eden klik in si znotraj." },
          ].map((b) => (
            <div key={b.t} className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-display text-lg font-bold">{b.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{b.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24">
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
                <AccordionTrigger className="text-left text-base font-semibold hover:no-underline">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA band */}
      <section id="cenik" className="bg-primary">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-16 md:flex-row md:items-center">
          <h2 className="font-display text-3xl font-extrabold text-primary-foreground md:text-4xl">
            Neomejen dostop do CARIFY Premium
          </h2>
          <Link to="/auth">
            <Button size="lg" className="rounded-xl bg-night-deep px-8 py-6 text-base font-semibold text-foreground hover:bg-night">
              Izberi naročnino
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60 bg-night-deep">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-4">
          <div>
            <Logo variant="inverse" className="h-7" />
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
