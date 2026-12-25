import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useContentItems } from "@/components/player/use-content";
import { ContentRow } from "@/components/player/ContentRow";
import { LIBRARY_FILTERS, normalizeCategory } from "@/lib/content";

export const Route = createFileRoute("/_authenticated/app/library")({
  ssr: false,
  head: () => ({ meta: [{ title: "Knjižnica – CARIFY" }] }),
  component: Library,
});

function Library() {
  const { data: items = [], isLoading, isError } = useContentItems();
  const [active, setActive] = useState<string>("vse");

  const filtered =
    active === "vse" ? items : items.filter((i) => normalizeCategory(i.category) === active);

  return (
    <div className="mx-auto max-w-2xl px-5 pt-6">
      <h1 className="font-display text-3xl font-bold">Knjižnica</h1>
      <p className="mt-1 text-muted-foreground">Vse vaje, na enem mestu.</p>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {LIBRARY_FILTERS.map((f) => (
          <button
            key={f.slug}
            onClick={() => setActive(f.slug)}
            aria-pressed={active === f.slug}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              active === f.slug ? "bg-primary text-primary-foreground" : "bg-card text-foreground"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-3 pb-10">
        {isLoading && <p className="text-sm text-muted-foreground">Nalaganje…</p>}
        {isError && <p className="text-sm text-destructive">Vsebin ni bilo mogoče naložiti.</p>}
        {filtered.map((it) => (
          <ContentRow key={it.id} item={it} />
        ))}
        {!isLoading && !isError && filtered.length === 0 && (
          <p className="text-sm text-muted-foreground">Ni vsebin v tej kategoriji.</p>
        )}
      </div>
    </div>
  );
}
