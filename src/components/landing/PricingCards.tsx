import { useNavigate } from "@tanstack/react-router";
import { Check, Crown, Sparkles, Infinity as InfinityIcon } from "lucide-react";
import { writeOnboarding } from "@/lib/onboarding-store";

type Plan = {
  key: "free" | "premium_monthly" | "lifetime";
  name: string;
  price: string;
  cadence: string;
  highlight?: boolean;
  badge?: string;
  features: string[];
  cta: string;
  icon: typeof Sparkles;
};

const plans: Plan[] = [
  {
    key: "free",
    name: "Brezplačni",
    price: "0 €",
    cadence: "vedno",
    icon: Sparkles,
    features: [
      "Osnovne meditacije",
      "Osnovne dihalne vaje",
      "Osnovni dnevnik",
      "Nekaj sprostitvenih zvokov",
    ],
    cta: "Začni brezplačno",
  },
  {
    key: "premium_monthly",
    name: "CARIFY Premium",
    price: "6,99 €",
    cadence: "mesečno",
    badge: "Najbolj priljubljen",
    highlight: true,
    icon: Crown,
    features: [
      "Vse meditacije",
      "Vse dihalne vaje",
      "Spanje in joga",
      "Vsi programi",
      "Premium dnevnik",
      "Sledenje napredku",
    ],
    cta: "Odkleni Premium",
  },
  {
    key: "lifetime",
    name: "CARIFY Lifetime",
    price: "89 €",
    cadence: "enkratno",
    icon: InfinityIcon,
    features: [
      "Vse iz Premium",
      "Doživljenjski dostop",
      "Vse prihodnje vsebine",
      "Brez ponavljajočih plačil",
    ],
    cta: "Doživljenjski dostop",
  },
];

export function PricingCards({ ctaTo = "/onboarding" }: { ctaTo?: "/onboarding" | "/onboarding/signup" }) {
  const navigate = useNavigate();
  const go = (planKey: Plan["key"]) => {
    writeOnboarding({ plan: planKey });
    navigate({ to: ctaTo });
  };
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {plans.map((p) => {
        const Icon = p.icon;
        return (
          <div
            key={p.key}
            className={`card-anim relative flex flex-col rounded-3xl border bg-card p-7 shadow-sm ${
              p.highlight ? "border-primary ring-2 ring-primary/30 md:-translate-y-2" : "border-border"
            }`}
          >
            {p.badge && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-primary-foreground shadow">
                {p.badge}
              </span>
            )}
            <div className="flex items-center gap-2 text-primary">
              <Icon className="h-5 w-5" />
              <span className="font-display text-sm font-bold uppercase tracking-wider">
                {p.name}
              </span>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-display text-4xl font-extrabold">{p.price}</span>
              <span className="text-sm text-muted-foreground">/ {p.cadence}</span>
            </div>
            <ul className="mt-5 flex-1 space-y-2.5 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => go(p.key)}
              className={`mt-6 inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition-colors ${
                p.highlight
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "bg-card text-foreground border border-border hover:bg-muted"
              }`}
            >
              {p.cta}
            </button>
          </div>
        );
      })}
    </div>
  );
}
