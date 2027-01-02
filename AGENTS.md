# Project rules

- `/app` is a layout route: `src/carify/Aplikacija.tsx` holds the shared state, draws the background and navigation and renders `<Outlet />`; `app.index.tsx` and `app.$.tsx` render the current screen through `Podstran`. Why: sub-pages must render their own content, while sound, scenery and the Cara chat survive page changes.
- Screens live in `src/carify/pogledi` and only draw what they get through `v`; logic and data stay in `Aplikacija.tsx`, `podatki.ts` and `dihanje.ts`. Why: the approved design can change without touching the logic.
- Never add invented reviews, ratings, user counts or content counts. Reviews come only from the `reviews` table, with consent and admin approval. Why: false reviews are illegal and mislead people.
- Copy is warm, plain, gender-neutral Slovenian; sentences and headings end with a period, buttons and labels do not.
- Audio plays through the single global player in `src/components/player` (one `<audio>` in the `/app` layout); pages call `usePlayer().open(item)` and never create their own audio element. Why: playback must survive page changes.
- Files in the private `content-media` bucket reach the browser only as signed URLs from `src/lib/media.functions.ts`, which checks the caller's access on the server first. Why: the service role key and premium files must never be exposed.
- Access rules live in `src/lib/access.ts` and category normalisation in `src/lib/content.ts`, shared by browser and server and covered by `src/test` (run `bunx vitest run`). Why: one source of truth for gating.
- Whether an item can be opened is decided only by `jeOdprta` in `src/lib/content.ts` (app, landing page and Cara); subscription and role in the browser come only from `useAccess`. Why: two copies of a rule drift apart.
- Subscription state is always re-read from Stripe in `src/lib/stripe.server.ts`; never trust the webhook payload order. Prices, terms and buttons all follow `stanjePlacil`. Why: the site must never offer a purchase that does not work.
- The browser gets the content list only from `mojKatalog`/`javniKatalog`, redacted by `zaKatalog`; direct `content_items` reads return premium rows only to entitled users, so a change to `hasActivePremium` needs the same change in that database policy. Why: paid exercise details must not be readable without access.
- A server function never calls another `createServerFn`; shared server code goes into `*.server.ts`. Before publishing, run the production build and open `/` in it. Why: a server function with no browser caller is dropped from the production build, which once took the home page down while dev worked.
- Large photos go through `src/carify/Foto.tsx`: every scene has a wide file and a tall `_m` crop for phones (at least 1800 px high). Why: phones have three pixels per point, so a wide photo stretched to full height looks blurred.
- Visitors and members see only items that open (`jeOdprta`); items without a recording stay hidden until the admin uploads one.
