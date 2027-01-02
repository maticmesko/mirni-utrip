import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { GostKnjiznica } from "@/carify/Gost";
import { javniKatalog } from "@/lib/katalog.functions";

export const Route = createFileRoute("/knjiznica")({
  validateSearch: z.object({ za: z.number().int().min(0).max(5).optional().catch(undefined), vaja: z.string().optional().catch(undefined) }),
  loader: () => javniKatalog(),
  staleTime: 60_000,
  head: () => ({ meta: [{ title: "Knjižnica – Carify" }, { name: "description", content: "Brezplačne vaje za umiritev, dihanje in spanje v slovenščini. Začneš takoj, brez računa." }] }),
  component: Knjiznica,
});

function Knjiznica() {
  const vsebine = Route.useLoaderData();
  const { za, vaja } = Route.useSearch();
  const navigate = Route.useNavigate();
  return <GostKnjiznica vsebine={vsebine} {...(za === undefined ? {} : { za })} {...(vaja ? { vaja } : {})} onIzbira={(x) => void navigate({ search: x, replace: !x.vaja })} />;
}
