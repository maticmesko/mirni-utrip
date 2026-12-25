import { createFileRoute, Outlet } from "@tanstack/react-router";
import { PlayerProvider, usePlayer } from "@/components/player/PlayerProvider";
import { FullPlayer, MiniPlayer, VideoView } from "@/components/player/PlayerUI";

// Layout za /app: predvajalnik živi tukaj, zato se zvok ob menjavi podstrani ne prekine.
export const Route = createFileRoute("/_authenticated/app")({
  component: AppLayout,
});

function AppLayout() {
  return (
    <PlayerProvider>
      <Outlet />
      <MiniPlayerSpacer />
      <MiniPlayer />
      <FullPlayer />
      <VideoView />
    </PlayerProvider>
  );
}

/** Prostor, da mini predvajalnik ne prekrije dna vsebine. */
function MiniPlayerSpacer() {
  const { track } = usePlayer();
  return track ? <div className="h-20" aria-hidden="true" /> : null;
}
