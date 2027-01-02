// Pogovorov ne shranjujemo, zato zgodovino pošlje brskalnik. Carine odgovore strežnik podpiše,
// da mu nihče ne more podtakniti besed, kot bi jih napisala Cara.
import { CARA_POZDRAV, CARA_STISKA } from "@/lib/cara-besedila";

export type Sporocilo = { role: "user" | "assistant"; content: string; podpis?: string | undefined };

export async function podpisiOdgovor(userId: string, besedilo: string, skrivnost: string) {
  const e = new TextEncoder();
  const k = await crypto.subtle.importKey("raw", e.encode(`cara:${skrivnost}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", k, e.encode(`${userId}\n${besedilo}`));
  return [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Sporočila za model: uporabnikova vsa, Carina samo tista, ki jih je res napisala aplikacija ali ta strežnik. */
export async function zaModel(sporocila: Sporocilo[], userId: string, skrivnost: string) {
  const out: { role: "user" | "assistant"; content: string }[] = [];
  for (const s of sporocila) {
    const pristno =
      s.role === "user" ||
      s.content === CARA_POZDRAV ||
      s.content === CARA_STISKA ||
      (!!s.podpis && s.podpis === (await podpisiOdgovor(userId, s.content, skrivnost)));
    if (pristno) out.push({ role: s.role, content: s.content });
  }
  return out;
}
