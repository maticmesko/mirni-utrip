import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Logo } from "@/components/app/Logo";
import pyramid from "@/assets/pyramid-green.png";
import { Wind, Moon, Music, BookOpen, Heart, Sparkles, Check } from "lucide-react";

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

const features = [
  { icon: Sparkles, title: "Vodene meditacije", desc: "Kratke in dolge meditacije za vsak trenutek dneva." },
  { icon: Wind, title: "Dihalne vaje", desc: "4-7-8, box breathing in grounding tehnike." },
  { icon: Moon, title: "Spanje", desc: "Sprostitve in zvoki za miren in globok spanec." },
  { icon: Music, title: "Sprostitveni zvoki", desc: "Dež, gozd, ocean, beli šum in več." },
  { icon: BookOpen, title: "Dnevnik počutja", desc: "Hvaležnost, mood check-in in vodena vprašanja." },
  { icon: Heart, title: "Programi", desc: "7 dni manj stresa, boljši spanec in več." },
];

const problems = [
  "Težko se umiriš po napornem dnevu",
  "Zvečer težko zaspiš",
  "Začneš rutino, pa po nekaj dneh odnehaš",
  "Nimaš enega prostora za meditacijo, dihanje in sprostitev",
];

const plans = [
  { name: "Brezplačni", price: "0 €", per: "vedno", cta: "Začni brezplačno", to: "/auth", features: ["Osnovne meditacije", "Osnovne dihalne vaje", "Osnovni dnevnik", "Nekaj sprostitvenih zvokov"] },
  { name: "CARIFY Premium", price: "6,99 €", per: "mesečno", highlight: true, cta: "Odkleni Premium", to: "/auth", features: ["Vse meditacije", "Vse dihalne vaje", "Spanje in joga", "Vsi programi", "Premium dnevnik", "Sledenje napredku"] },
  { name: "CARIFY Lifetime", price: "89 €", per: "enkratno", cta: "Doživljenjski dostop", to: "/auth", features: ["Vse iz Premium", "Doživljenjski dostop", "Vse prihodnje vsebine"] },
];

const faqs = [
  { q: "Ali je CARIFY v slovenščini?", a: "Da, celotna aplikacija in vse vsebine so v slovenskem jeziku." },
  { q: "Ali lahko CARIFY uporabljam brezplačno?", a: "Da. Brezplačni račun ti odpre izbrane meditacije, dihalne vaje in osnovni dnevnik." },
  { q: "Kako odpovem naročnino?", a: "Naročnino lahko kadarkoli odpoveš v svojem profilu. Premium dostop ostane do konca obračunskega obdobja." },
  { q: "Ali CARIFY nadomešča terapijo?", a: "Ne. CARIFY je wellness in samopomočna aplikacija, ne nadomestek strokovne medicinske ali psihoterapevtske pomoči." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Logo className="h-7" />
          <div className="flex items-center gap-2">
            <Link to="/auth"><Button variant="ghost" size="sm">Prijava</Button></Link>
            <Link to="/auth"><Button size="sm">Začni</Button></Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-sage-soft/50 via-background to-background" />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-sage-soft px-3 py-1 text-xs font-medium text-primary">
              Nova slovenska wellness aplikacija
            </div>
            <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">Tvoj miren prostor za vsak dan.</h1>
            <p className="mt-5 text-lg text-muted-foreground md:text-xl">
              CARIFY je slovenska wellness aplikacija za meditacije, dihalne vaje, spanje, sprostitvene zvoke in dnevnik počutja.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/auth"><Button size="lg" className="rounded-full px-6">Začni brezplačno</Button></Link>
              <Link to="/auth"><Button size="lg" variant="outline" className="rounded-full px-6">Odkleni Premium</Button></Link>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">Brez kartice. Brez zavez.</p>
          </div>
          <div className="relative flex items-center justify-center">
            <div className="absolute h-72 w-72 rounded-full bg-sage/20 blur-3xl" />
            <img src={pyramid} alt="" className="relative h-64 w-64 float-slow opacity-90" />
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-3xl font-semibold md:text-4xl">Se počutiš preobremenjeno, utrujeno ali razpršeno?</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">CARIFY združi tvoje male rituale dobrega počutja v eno preprosto aplikacijo.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {problems.map((p) => (
            <Card key={p} className="border-border/60 bg-surface-warm p-5">
              <p className="text-base">{p}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-sage-soft/40 py-16">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-3xl font-semibold md:text-4xl">Vse, kar potrebuješ za miren dan</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <Card key={f.title} className="border-border/50 bg-card p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-sage-soft text-primary">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="text-center">
          <h2 className="text-3xl font-semibold md:text-4xl">Preprost dostop. Tvoj tempo.</h2>
          <p className="mt-3 text-muted-foreground">Začni brezplačno. Nadgradi, ko boš pripravljen/a.</p>
        </div>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {plans.map((p) => (
            <Card key={p.name} className={`relative p-7 ${p.highlight ? "border-primary bg-card shadow-lg ring-1 ring-primary/20" : "bg-surface-warm"}`}>
              {p.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                  Najbolj priljubljen
                </div>
              )}
              <h3 className="text-xl font-semibold">{p.name}</h3>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-4xl font-semibold">{p.price}</span>
                <span className="text-sm text-muted-foreground">/ {p.per}</span>
              </div>
              <ul className="mt-5 space-y-2 text-sm">
                {p.features.map((x) => (
                  <li key={x} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 text-primary" /><span>{x}</span></li>
                ))}
              </ul>
              <Link to={p.to} className="mt-6 block">
                <Button className="w-full" variant={p.highlight ? "default" : "outline"}>{p.cta}</Button>
              </Link>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-sage-soft/30 py-16">
        <div className="mx-auto max-w-3xl px-5">
          <h2 className="text-3xl font-semibold md:text-4xl">Pogosta vprašanja</h2>
          <Accordion type="single" collapsible className="mt-8">
            {faqs.map((f, i) => (
              <AccordionItem key={i} value={`f${i}`} className="border-border/60">
                <AccordionTrigger className="text-left text-base">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <footer className="border-t border-border/60 py-10 text-center text-sm text-muted-foreground">
        <Logo className="mx-auto h-6 opacity-80" />
        <p className="mt-3">© {new Date().getFullYear()} CARIFY · Naredi današnji dan malo lažji.</p>
      </footer>
    </div>
  );
}
