// Pravila dostopa do vsebin. Brez odvisnosti, da jih lahko uporabljata brskalnik in strežnik.

export type SubscriptionInfo = {
  plan_type: string;
  status: string;
  expires_at: string | null;
};

/** Veljaven plačljiv dostop: lifetime ali aktiven premium_monthly, ki ni potekel. */
export function hasActivePremium(sub: SubscriptionInfo | null | undefined, now: Date = new Date()) {
  if (!sub) return false;
  if (sub.plan_type === "lifetime") return true;
  if (sub.plan_type === "premium_monthly" && sub.status === "active") {
    if (!sub.expires_at) return true;
    return new Date(sub.expires_at).getTime() > now.getTime();
  }
  return false;
}

/** Ali sme uporabnik odpreti vsebino. Admin sme vse. */
export function canAccessContent(
  item: { is_premium: boolean },
  sub: SubscriptionInfo | null | undefined,
  isAdmin: boolean,
  now: Date = new Date(),
) {
  if (!item.is_premium) return true;
  return isAdmin || hasActivePremium(sub, now);
}

/**
 * Koliko sekund velja povezava do posnetka. Izdane povezave ni mogoče preklicati, zato pri
 * plačljivih traja le toliko, kot posnetek (najmanj 10 minut, največ eno uro). Predvajalnik jo obnovi.
 */
export function veljavnostPovezave(item: { is_premium: boolean; duration_minutes?: number | null }) {
  if (!item.is_premium) return 6 * 60 * 60;
  return Math.min(60 * 60, Math.max(10 * 60, (item.duration_minutes ?? 0) * 60 + 5 * 60));
}
