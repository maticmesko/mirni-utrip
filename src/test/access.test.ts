import { describe, expect, it } from "vitest";
import { canAccessContent, hasActivePremium } from "@/lib/access";
import { normalizeCategory } from "@/lib/content";

const now = new Date("2026-12-25T12:00:00Z");
const premium = { is_premium: true };

describe("dostop do premium vsebin", () => {
  it("lifetime ima dostop", () => {
    expect(canAccessContent(premium, { plan_type: "lifetime", status: "active", expires_at: null }, false, now)).toBe(true);
  });
  it("aktiven premium_monthly, ki ni potekel, ima dostop", () => {
    expect(canAccessContent(premium, { plan_type: "premium_monthly", status: "active", expires_at: "2027-01-10T00:00:00Z" }, false, now)).toBe(true);
  });
  it("potekel premium_monthly nima dostopa", () => {
    expect(canAccessContent(premium, { plan_type: "premium_monthly", status: "active", expires_at: "2026-12-01T00:00:00Z" }, false, now)).toBe(false);
  });
  it("neaktiven premium_monthly nima dostopa", () => {
    expect(hasActivePremium({ plan_type: "premium_monthly", status: "cancelled", expires_at: null }, now)).toBe(false);
  });
  it("brezplačen uporabnik nima dostopa, admin ga ima", () => {
    const free = { plan_type: "free", status: "active", expires_at: null };
    expect(canAccessContent(premium, free, false, now)).toBe(false);
    expect(canAccessContent(premium, free, true, now)).toBe(true);
    expect(canAccessContent(premium, null, false, now)).toBe(false);
  });
  it("brezplačna vsebina je odprta vsem prijavljenim", () => {
    expect(canAccessContent({ is_premium: false }, null, false, now)).toBe(true);
  });
});

describe("kategorije", () => {
  it("slug iz baze in oznaka iz admina dasta isti slug", () => {
    expect(normalizeCategory("Meditacija")).toBe("meditacije");
    expect(normalizeCategory("meditacije")).toBe("meditacije");
    expect(normalizeCategory("Dihanje")).toBe("dihalne-vaje");
    expect(normalizeCategory("dihalne-vaje")).toBe("dihalne-vaje");
    expect(normalizeCategory("Spanje")).toBe("spanje");
    expect(normalizeCategory("Zvoki")).toBe("zvoki");
    expect(normalizeCategory("joga")).toBe("joga");
    expect(normalizeCategory("raztezanje")).toBe("raztezanje");
    expect(normalizeCategory("afirmacije")).toBe("afirmacije");
  });
});
