// Tiny localStorage helper for the onboarding quiz answers (pre-signup).
export type OnboardingAnswers = {
  email?: string;
  name?: string;
  reason?: string;
  mood?: string;
  goal?: string;
  time?: number;
  plan?: "free" | "premium_monthly" | "lifetime";
};

const KEY = "carify_onboarding";

export function readOnboarding(): OnboardingAnswers {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as OnboardingAnswers) : {};
  } catch {
    return {};
  }
}

export function writeOnboarding(patch: Partial<OnboardingAnswers>) {
  if (typeof window === "undefined") return;
  const next = { ...readOnboarding(), ...patch };
  window.localStorage.setItem(KEY, JSON.stringify(next));
}

export function clearOnboarding() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
}
