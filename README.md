# CARIFY — Tehnični pregled

CARIFY je slovenska wellness aplikacija (meditacije, dihalne vaje, spanje, zvoki, dnevnik) prenovljena kot **mobile-first web app**. Stara WordPress + članska vtičnica je v celoti opuščena.

## Arhitektura

- **Frontend:** TanStack Start (React 19, Vite 7), Tailwind v4, shadcn/ui.
- **Backend / DB / Auth:** Lovable Cloud (Supabase). Vsi uporabniki, vsebine in zapisi živijo v Postgresu z Row Level Security.
- **Plačila (faza 2):** Stripe Checkout (mesečna naročnina + enkratni doživljenjski paket).
- **Webhooki:** Stripe → `/api/public/stripe-webhook` posodablja `subscriptions.plan_type` in `status`.
- **Dostop do vsebin:** določa kombinacija `content_items.is_premium` + uporabnikov zapis v `subscriptions` (RLS politike enforce-ajo dostop na bazi).

### Vlogi WordPressa več NI

| Stara rešitev (WP) | Nova rešitev |
|--------------------|--------------|
| Aztec tema | Lasten TanStack Start frontend |
| Members plugin | `auth.users` + `public.subscriptions` |
| Premium content shortcodes | `content_items.is_premium` + RLS politike |
| Admin v wp-admin | Admin stran v `/app/admin` (role `admin` v `user_roles`) |
| PayPal/WooCommerce | Stripe Checkout + webhooki |

## Tabele

- `profiles` — uporabniški profil (`full_name`, jezik, ipd.).
- `subscriptions` — `plan_type` (`free` | `premium_monthly` | `lifetime`), `status`, `expires_at`, `stripe_customer_id`, `stripe_subscription_id`.
- `user_roles` — `user` ali `admin` (preverjamo z `public.has_role()`).
- `content_categories`, `content_items` — knjižnica vsebin (`is_premium`, `media_type`, ipd.).
- `favorites`, `completed_sessions`, `journal_entries`, `mood_checkins`, `programs`.

Vse user-scoped tabele imajo RLS politike vezane na `auth.uid()`. Premium vsebine RLS na `content_items` preverja preko `has_role` ali `is_premium_user()` (security definer fn).

## Logika dostopa (`access_level`)

```
free user                → vidi samo content_items kjer is_premium = false
premium_monthly active   → vidi vse
lifetime                 → vidi vse, trajno
admin (user_roles.role)  → polna pravica branja + urejanja
```

Aplikacija to preverja na dveh mestih:
1. **UI gating** — `is_premium` flag pokaže ključavnico in odpre `/app/paywall`.
2. **DB gating** — RLS politike v Postgresu so končni avtoriteta. Frontend ne odloča sam.

## Stripe (faza 2)

1. Uporabnik klikne paket v `/app/paywall`.
2. Server fn `createCheckoutSession` ustvari Stripe Checkout sejo z `metadata.user_id` in `metadata.plan_type`.
3. Stripe pošlje webhook (`checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`) na `/api/public/stripe-webhook`.
4. Webhook (s preverjenim podpisom!) posodobi `subscriptions` z `supabaseAdmin`.
5. Naslednji request uporabnika takoj vidi nov status — paywall izgine, RLS odpre Premium vsebine.

Lifetime paket je `mode=payment` (enkratno plačilo) in nastavi `plan_type='lifetime'` trajno.

## Admin

`/app/admin` (samo `user_roles.role = 'admin'`) ponuja:
- CRUD nad `content_items` in `content_categories`.
- Pregled uporabnikov in ročno spremembo `plan_type` (npr. za podporo / promo).
- Pregled `completed_sessions` in osnovnih statistik uporabe.

## Lokalni razvoj

Vse spremembe sheme gredo skozi `supabase/migrations`. Nikoli ne urejaj `src/integrations/supabase/{client,types}.ts` — generirano avtomatsko.

## Razvojni TODO

- [ ] Stripe Checkout + webhook handler
- [ ] Admin CRUD
- [ ] Predvajalnik (audio + breathing circle)
- [ ] Onboarding (3-koračni mood / cilji)
- [ ] PWA manifest + offline cache za že prenesene seje
