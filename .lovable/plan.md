## Načrt sprememb

### 1. Landing page (`src/routes/index.tsx` + `src/styles.css`)
- **Odstrani** velik zeleni "blob" krog in `breathe` / floating animacijo za hero gumbom. Hero ostane čist: naslov, podnaslov, email zajem + CTA.
- **Email capture na vrhu**: namesto da "Začni brezplačno" pelje na `/auth`, dodam inline email input ("Vpiši email za začetek") → shrani v novo tabelo `leads` (email, source, created_at) preko serverFn → nato preusmeri na `/onboarding`.
- **Sekcija "Razišči knjižnico"**: vsaka preview kartica dobi funkcionalen **mini audio player** (HTML5 `<audio>` s 30-sek sample preview) za meditacije/spanje/zvoke, in **animiran dihalni krog** (CSS animacija 4-7-8) za dihalne vaje. Lock badge ostane samo na polnih vsebinah.
- **Nova sekcija "Paketi"** spodaj na landing pagu: 3 kartice (Brezplačni 0€, Premium 6,99€/mes — označen "Najbolj priljubljen", Lifetime 89€) z bullet listami kot je user napisal. CTA-ji vodijo v `/onboarding`.
- **Rajcig / tease**: dodam "Poglej, kaj boš odklenil/a" trak s številkami (200+ meditacij, 50+ dihalnih vaj, …) in screenshot-style mockup app vsebine, plus social proof citate.

### 2. Onboarding kviz (nov flow)
Novi routi (vsi `ssr: false`, brez auth zaščite):
```
src/routes/onboarding/index.tsx     -> korak 1: zakaj si tu (stres, spanec, fokus, …)
src/routes/onboarding/mood.tsx      -> korak 2: kako se počutiš (slider/emoji)
src/routes/onboarding/goal.tsx      -> korak 3: cilj (umirjenost, boljši spanec, …)
src/routes/onboarding/time.tsx      -> korak 4: koliko časa dnevno
src/routes/onboarding/plan.tsx      -> personaliziran rezultat + paketi (3 kartice) + CTA "Začni"
src/routes/onboarding/signup.tsx    -> šele tu: ime + geslo (email že imamo) → Supabase signUp
```
- Odgovori se hranijo v `localStorage` med koraki, ob signUp se zapišejo v `profiles.onboarding_*` polja.
- Progress bar (1/5, 2/5 …) na vrhu, "Nazaj" gumb, fun ilustracije.
- Po `/onboarding/plan` izbira paketa:
  - **Brezplačni** → signup → `/app`
  - **Premium/Lifetime** → signup → Stripe Checkout (Faza 2; za zdaj placeholder gumb "Pripravljam plačilo" + TODO).

### 3. Database
Nova migracija:
- `leads` tabela (id, email unique, source, onboarding_data jsonb, created_at). Public INSERT dovoljen (za anon zajem), SELECT samo admin.
- `profiles` razširim z `onboarding_reason`, `onboarding_goal`, `onboarding_time_minutes`, `onboarding_completed_at`.

### 4. Auth refactor
- `/auth` route ostane za obstoječe uporabnike (prijava) — registracija se zdaj zgodi izključno preko onboarding flowa.
- `BottomNav` / landing CTA-ji posodobljeni.

### 5. Stripe placeholder
- Spodaj na landing pagu in v `/onboarding/plan` paketih CTA-ji vodijo skozi onboarding; ko izbere plačljiv paket, po signupu kličemo serverFn `createCheckoutSession` (stub za zdaj — vrne TODO toast). Pravi Stripe wiring je naslednji korak (Faza 2, kot je že v README).

### Tehnične opombe
- Nov serverFn `src/lib/leads.functions.ts` z `captureLead({email, source})` → `supabaseAdmin.from('leads').upsert(...)`.
- Audio preview sample: za zdaj uporabim 1 generičen 30-sek mp3 (placeholder URL ali kratek tone), kasneje zamenjamo s pravimi posnetki.
- Vse karte ostanejo `card-anim`, brand barve, Montserrat/Fira Sans.
- Dark/light tema deluje na vseh novih straneh.

Po potrditvi grem v build mode in implementiram.
