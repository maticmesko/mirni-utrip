import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Lock, Play } from "lucide-react";

export const Route = createFileRoute("/_authenticated/app/library")({
  ssr: false,
  component: Library,
});

type Item = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  duration_minutes: number;
  is_premium: boolean;
  thumbnail_url: string | null;
};

const filters = ["Vse", "Meditacija", "Dihanje", "Spanje", "Zvoki"];

function Library() {
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState("Vse");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("content_items").select("*").order("created_at", { ascending: false }).then(({ data }) => {
      setItems((data ?? []) as Item[]);
      setLoading(false);
    });
  }, []);

  const filtered = active === "Vse" ? items : items.filter((i) => i.category.toLowerCase().includes(active.toLowerCase()));

  return (
    <div className="mx-auto max-w-2xl px-5 pt-6">
      <h1 className="font-display text-3xl font-bold">Knjižnica</h1>
      <p className="mt-1 text-muted-foreground">Vse vaje, na enem mestu.</p>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setActive(f)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              active === f ? "bg-primary text-primary-foreground" : "bg-card text-foreground"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-3 pb-10">
        {loading && <p className="text-sm text-muted-foreground">Nalaganje…</p>}
        {filtered.map((it) => (
          <Link
            key={it.id}
            to={it.is_premium ? "/app/paywall" : "/app/library"}
            className="card-anim flex items-center gap-4 rounded-2xl bg-card p-3 shadow-sm"
          >
            <div className="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-primary/80 to-sage text-primary-foreground">
              {it.is_premium ? <Lock className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
                {it.category} · {it.duration_minutes} min
              </p>
              <h4 className="mt-0.5 truncate font-display text-base font-bold">{it.title}</h4>
              {it.description && <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{it.description}</p>}
            </div>
          </Link>
        ))}
        {!loading && filtered.length === 0 && (
          <p className="text-sm text-muted-foreground">Ni vsebin v tej kategoriji.</p>
        )}
      </div>
    </div>
  );
}
