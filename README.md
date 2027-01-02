# CARIFY

Slovenska spletna aplikacija za umirjanje: meditacije, dihalne vaje, spanje, zvoki, dnevnik počutja in sogovornica Cara. WordPress in njegovi članski vtičniki se ne uporabljajo več.

## Strani

| Naslov | Vsebina |
| --- | --- |
| `/` | Prva stran |
| `/onboarding` | Štiri vprašanja, osebni načrt in ustvarjanje računa |
| `/auth`, `/forgot-password`, `/reset-password` | Prijava in geslo |
| `/app`, `/app/*` | Aplikacija za prijavljene (danes, knjižnica, dnevnik, Cara, profil, paketi) |
| `/admin` | Urejanje vsebin, nalaganje posnetkov in potrjevanje mnenj (samo admin) |
| `/pogoji`, `/zasebnost` | Pravne strani |

## Zgradba

- `src/routes` strani
- `src/carify` aplikacija in njen videz (`pogledi` so zasloni)
- `src/components/player` predvajalnik
- `src/components/ui` osnovni gradniki, ki jih uporablja urejanje vsebin
- `src/lib` strežniške funkcije in pravila dostopa

## Uporabniki, dostop in plačila

- Uporabnike in podatke hrani Lovable Cloud. Dostop do vrstic omejujejo pravila v bazi.
- Premium vsebine (`content_items.is_premium`) odpre veljavna mesečna ali letna naročnina (`subscriptions.plan_type`, `status`, `expires_at`) ali vloga `admin` (`user_roles`). Pravilo je v `src/lib/access.ts`. Isto pravilo varuje tudi neposredno branje iz baze; seznam vsebin z zaklenjenimi postavkami pripravi strežnik (`src/lib/katalog.functions.ts`).
- Posnetki so v zasebni shrambi `content-media`. Strežnik izda začasno povezavo šele po preverjanju dostopa.
- Plačila ureja Stripe (`src/lib/stripe.server.ts`, `placila.functions.ts`, obvestila na `/api/public/stripe`). Nakup se vklopi sam, ko sta nastavljeni skrivnosti `STRIPE_SECRET_KEY` in `STRIPE_WEBHOOK_SECRET`. Z javnim ključem `STRIPE_PUBLISHABLE_KEY` se plačilo odpre v oknu Carifyja (`src/carify/Nakup.tsx`), brez njega pa na Stripovi strani.
- Urejanje paketov uporabnikov v `/admin` še ne obstaja.

## Preverjanje

```bash
bunx vitest run
```
