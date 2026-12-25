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
