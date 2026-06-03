import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/app/journal")({
  ssr: false,
  component: Journal,
});

type Entry = { id: string; content: string; created_at: string };

function Journal() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () =>
    supabase.from("journal_entries").select("id, content, created_at").order("created_at", { ascending: false }).limit(20).then(({ data }) => setEntries((data ?? []) as Entry[]));

  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!text.trim()) return;
    setSaving(true);
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from("journal_entries").insert({ content: text, user_id: u.user!.id });
    setSaving(false);
    if (error) return toast.error(error.message);
    setText("");
    toast.success("Zapis shranjen");
    load();
  };

  return (
    <div className="mx-auto max-w-2xl px-5 pt-6 pb-10">
      <h1 className="font-display text-3xl font-bold">Dnevnik</h1>
      <p className="mt-1 text-muted-foreground">Kako si danes? Zapiši nekaj besed.</p>

      <div className="mt-6 rounded-3xl bg-card p-4 shadow-sm">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Danes čutim…"
          rows={5}
          className="resize-none border-0 bg-transparent focus-visible:ring-0"
        />
        <Button onClick={save} disabled={saving || !text.trim()} className="mt-3 w-full rounded-full">
          {saving ? "Shranjujem…" : "Shrani zapis"}
        </Button>
      </div>

      <h3 className="mt-10 font-display text-lg font-semibold">Pretekli zapisi</h3>
      <div className="mt-4 space-y-3">
        {entries.map((e) => (
          <div key={e.id} className="card-anim rounded-2xl bg-card p-4 shadow-sm">
            <p className="text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString("sl-SI")}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm">{e.content}</p>
          </div>
        ))}
        {entries.length === 0 && <p className="text-sm text-muted-foreground">Še ni zapisov.</p>}
      </div>
    </div>
  );
}
