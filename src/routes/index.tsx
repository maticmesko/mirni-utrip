import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Logo } from "@/components/app/Logo";
import heroCollage from "@/assets/hero-collage.jpg";
import devices from "@/assets/devices-mockup.jpg";
import catMeditation from "@/assets/cat-meditation.jpg";
import catBreathing from "@/assets/cat-breathing.jpg";
import catSleep from "@/assets/cat-sleep.jpg";
import catSounds from "@/assets/cat-sounds.jpg";
import { Lock } from "lucide-react";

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
        <img src={heroCollage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-night-deep/70 via-night-deep/75 to-night-deep" />
        <div className="relative mx-auto max-w-5xl px-6 pt-40 pb-32 text-center md:pt-48 md:pb-40">
          <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight md:text-7xl">
            Tvoj miren prostor.<br />
            <span className="text-primary">Vsak dan.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base text-muted-foreground md:text-lg">
            Meditacije, dihalne vaje, sprostitveni zvoki, spanje in dnevnik počutja — v slovenščini, kjerkoli si.
          </p>

          <div className="mx-auto mt-10 inline-flex flex-col items-center">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-5xl font-bold">6,99 €</span>
              <span className="text-sm text-muted-foreground">/ mesečno</span>
            </div>
            <Link to="/auth" className="mt-6">
              <Button size="lg" className="rounded-full bg-primary px-10 py-6 text-base font-semibold text-primary-foreground hover:bg-primary/90">
                Odkleni Premium
              </Button>
            </Link>
            <p className="mt-3 text-sm text-muted-foreground">Začni 7 dni brezplačno</p>
          </div>
        </div>
      </section>

      {/* Split section — Enjoy your content / Vse vsebine na enem mestu */}
      <section className="relative py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2">
          <div className="relative">
            <div className="absolute -left-6 top-6 text-8xl font-extrabold text-white/[0.04] select-none">C</div>
            <div className="relative overflow-hidden rounded-3xl">
              <img src={catMeditation} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" />
            </div>
          </div>
          <div>
            <h2 className="dot-title text-3xl font-bold md:text-5xl">Uživaj v vsebini</h2>
            <p className="mt-6 text-base text-muted-foreground md:text-lg">
              Več kot 100 vodenih meditacij, dihalnih vaj in sprostitvenih zvokov. Vse na enem mestu, v slovenskem jeziku — zate, za danes.
            </p>
            <Link to="/auth" className="mt-8 inline-block">
              <Button size="lg" className="rounded-full bg-primary px-8 py-6 text-base font-semibold text-primary-foreground hover:bg-primary/90">
                Odpri knjižnico
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories grid — "All the TV you love" style */}
      <section id="vsebine" className="py-24">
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

      {/* Any device */}
      <section className="relative overflow-hidden py-24">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <h2 className="dot-title text-3xl font-bold md:text-5xl">Uporabljaj kjerkoli</h2>
          <p className="mx-auto mt-5 max-w-2xl text-muted-foreground">
            CARIFY deluje na vseh napravah — telefon, tablica, računalnik. Brez aplikacije, kar v brskalniku.
          </p>
          <div className="mt-12 flex justify-center">
            <img src={devices} alt="CARIFY na napravah" loading="lazy" className="w-full max-w-3xl rounded-3xl" />
          </div>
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

      {/* Orange-band-style CTA (in CARIFY green) */}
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
