# Project rules

- `/app` is a layout route (`_authenticated/app.tsx`, renders `<Outlet />`); the home screen lives in `app.index.tsx`. Why: sub-pages must render their own content.
- Audio plays through the single global player in `src/components/player` (one `<audio>` in the `/app` layout); pages call `usePlayer().open(item)` and never create their own audio element. Why: playback must survive page changes.
- Files in the private `content-media` bucket reach the browser only as signed URLs from `src/lib/media.functions.ts`, which checks the caller's access on the server first. Why: the service role key and premium files must never be exposed.
- Access rules live in `src/lib/access.ts` and category normalisation in `src/lib/content.ts`, shared by browser and server and covered by `src/test` (run `bunx vitest run`). Why: one source of truth for gating.
