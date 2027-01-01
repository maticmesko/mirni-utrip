import { createFileRoute } from "@tanstack/react-router";
import { PlayerProvider } from "@/components/player/PlayerProvider";
import { VideoView } from "@/components/player/PlayerUI";
import { Aplikacija } from "@/carify/Aplikacija";

// Postavitev za /app: Aplikacija izriše ozadje, navigacijo in <Outlet />, zvok pa se ob menjavi podstrani ne prekine.
export const Route = createFileRoute("/_authenticated/app")({
  head: () => ({ meta: [{ title: "Carify" }] }),
  component: () => (
    <PlayerProvider>
      <Aplikacija />
      <VideoView />
    </PlayerProvider>
  ),
});
