import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { NaloziVec } from "@/carify/admin/NaloziVec";
import { MnenjaAdmin } from "@/carify/admin/MnenjaAdmin";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Upload,
  Trash2,
  Pencil,
  Play,
  Loader2,
  Plus,
  Crown,
  ChevronLeft,
  Image as ImageIcon,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  ssr: false,
  beforeLoad: async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw redirect({ to: "/auth" });
    const { data: isAdmin, error } = await supabase.rpc("has_role", {
      _user_id: u.user.id,
      _role: "admin",
    });
    if (error) console.error("has_role error", error);
    if (!isAdmin) throw redirect({ to: "/app" });
  },
  component: AdminPage,
});

type Item = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  duration_minutes: number;
  difficulty: string;
  is_premium: boolean;
  media_type: string;
  media_url: string | null;
  thumbnail_url: string | null;
  is_featured: boolean;
  created_at: string;
};

type Program = {
  id: string;
  title: string;
  slug: string | null;
  description: string | null;
  number_of_days: number;
  is_premium: boolean;
  thumbnail_url: string | null;
};

const CATEGORIES = ["Meditacija", "Dihanje", "Spanje", "Zvoki", "Joga", "Raztezanje", "Afirmacije", "Program"];
const DIFFICULTIES = ["Začetnik", "Srednji", "Napredni"];

function AdminPage() {
  const [tab, setTab] = useState<"content" | "upload" | "reviews" | "programs">("content");
  return (
    <div className="min-h-screen bg-background"><div className="mx-auto max-w-4xl px-5 pt-6 pb-10">
      <div className="flex items-center gap-3">
        <Link to="/app" aria-label="Nazaj v aplikacijo" className="grid h-9 w-9 place-items-center rounded-full bg-card">
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
        <div>
          <h1 className="font-display text-3xl">Urejanje vsebin</h1>
          <p className="text-sm text-muted-foreground">Upravljaj vsebine in programe.</p>
        </div>
      </div>

      <div className="mt-6 flex max-w-full overflow-x-auto rounded-full bg-card p-1 shadow-sm">
        {(["content", "upload", "reviews", "programs"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`whitespace-nowrap rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
              tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            {{ content: "Vsebine", upload: "Naloži posnetke", reviews: "Mnenja", programs: "Programi" }[t]}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "content" ? <ContentAdmin /> : tab === "upload" ? <NaloziVec /> : tab === "reviews" ? <MnenjaAdmin /> : <ProgramsAdmin />}
      </div>
    </div></div>
  );
}

/* -------------------- Content admin -------------------- */

function ContentAdmin() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Item | null>(null);
  const [openForm, setOpenForm] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("content_items")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setItems((data ?? []) as Item[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const del = async (id: string, mediaPath: string | null, thumbPath: string | null) => {
    if (!confirm("Izbriši vsebino?")) return;
    const paths = [mediaPath, thumbPath].filter((p): p is string => !!p && !p.startsWith("http"));
    if (paths.length) await supabase.storage.from("content-media").remove(paths);
    const { error } = await supabase.from("content_items").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Izbrisano");
    load();
  };

  const preview = async (path: string | null) => {
    if (!path) return toast.error("Ni datoteke");
    if (path.startsWith("http")) return window.open(path, "_blank");
    const { data, error } = await supabase.storage
      .from("content-media")
      .createSignedUrl(path, 300);
    if (error || !data) return toast.error(error?.message ?? "Napaka");
    window.open(data.signedUrl, "_blank");
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">
          Vsebine <span className="text-muted-foreground">({items.length})</span>
        </h2>
        <Button
          onClick={() => {
            setEditing(null);
            setOpenForm(true);
          }}
          className="rounded-full"
        >
          <Plus className="h-4 w-4" /> Nova vsebina
        </Button>
      </div>

      <div className="mt-4 space-y-2">
        {loading && <p className="text-sm text-muted-foreground">Nalagam…</p>}
        {items.map((it) => (
          <div
            key={it.id}
            className="flex items-center gap-3 rounded-2xl bg-card p-3 shadow-sm"
          >
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary/70 to-sage text-primary-foreground">
              {it.is_premium ? (
                <Crown className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
                {it.category} · {it.duration_minutes} min · {it.difficulty}
              </p>
              <h4 className="truncate font-display text-sm font-bold">{it.title}</h4>
              <p className="truncate text-xs text-muted-foreground">
                {it.media_url ?? "brez datoteke"}
              </p>
            </div>
            <div className="flex gap-1">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => preview(it.media_url)}
                aria-label="Predvajaj"
              >
                <Play className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => {
                  setEditing(it);
                  setOpenForm(true);
                }}
                aria-label="Uredi"
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => del(it.id, it.media_url, it.thumbnail_url)}
                aria-label="Izbriši"
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
        ))}
        {!loading && items.length === 0 && (
          <p className="text-sm text-muted-foreground">Še ni vsebin.</p>
        )}
      </div>

      <ContentForm
        open={openForm}
        onClose={() => setOpenForm(false)}
        item={editing}
        onSaved={() => {
          setOpenForm(false);
          load();
        }}
      />
    </div>
  );
}

function ContentForm({
  open,
  onClose,
  item,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  item: Item | null;
  onSaved: () => void;
}) {
  const empty = useMemo(
    () => ({
      title: "",
      description: "",
      category: "Meditacija",
      duration_minutes: 5,
      difficulty: "Začetnik",
      is_premium: false,
      is_featured: false,
      media_type: "audio",
      media_url: "" as string | null,
      thumbnail_url: "" as string | null,
    }),
    [],
  );
  const [form, setForm] = useState(empty);
  const [audio, setAudio] = useState<File | null>(null);
  const [thumb, setThumb] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (item) {
      setForm({
        title: item.title,
        description: item.description ?? "",
        category: item.category,
        duration_minutes: item.duration_minutes,
        difficulty: item.difficulty,
        is_premium: item.is_premium,
        is_featured: item.is_featured,
        media_type: item.media_type,
        media_url: item.media_url,
        thumbnail_url: item.thumbnail_url,
      });
    } else {
      setForm(empty);
    }
    setAudio(null);
    setThumb(null);
  }, [item, empty, open]);

  const upload = async (file: File, folder: string): Promise<string> => {
    const ext = file.name.split(".").pop() ?? "bin";
    const path = `${folder}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage
      .from("content-media")
      .upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    return path;
  };

  const submit = async () => {
    if (!form.title.trim()) return toast.error("Naslov je obvezen");
    setSaving(true);
    try {
      let media_url = form.media_url;
      let thumbnail_url = form.thumbnail_url;

      if (audio) media_url = await upload(audio, "audio");
      if (thumb) thumbnail_url = await upload(thumb, "thumbnails");

      const payload = {
        title: form.title,
        description: form.description || null,
        category: form.category,
        duration_minutes: Number(form.duration_minutes) || 0,
        difficulty: form.difficulty,
        is_premium: form.is_premium,
        is_featured: form.is_featured,
        media_type: form.media_type,
        media_url,
        thumbnail_url,
      };

      const q = item
        ? supabase.from("content_items").update(payload).eq("id", item.id)
        : supabase.from("content_items").insert(payload);
      const { error } = await q;
      if (error) throw error;
      toast.success(item ? "Posodobljeno" : "Ustvarjeno");
      onSaved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Napaka");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{item ? "Uredi vsebino" : "Nova vsebina"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <Label>Naslov</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div>
            <Label>Opis</Label>
            <Textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Kategorija</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm({ ...form, category: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Težavnost</Label>
              <Select
                value={form.difficulty}
                onValueChange={(v) => setForm({ ...form, difficulty: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DIFFICULTIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Trajanje (min)</Label>
              <Input
                type="number"
                min={1}
                value={form.duration_minutes}
                onChange={(e) =>
                  setForm({ ...form, duration_minutes: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <Label>Tip medija</Label>
              <Select
                value={form.media_type}
                onValueChange={(v) => setForm({ ...form, media_type: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="audio">Audio</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                  <SelectItem value="sound">Zvok narave</SelectItem>
                  <SelectItem value="breathing">Dihalna vaja</SelectItem>
                  <SelectItem value="text">Zapis</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-4 pt-1">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_premium}
                onChange={(e) => setForm({ ...form, is_premium: e.target.checked })}
              />
              Premium
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
              />
              Izpostavljeno
            </label>
          </div>

          <div className="rounded-xl border border-dashed border-border p-3">
            <Label className="flex items-center gap-2">
              <Upload className="h-4 w-4" /> Audio / Video datoteka
            </Label>
            <Input
              type="file"
              accept="audio/*,video/*"
              onChange={(e) => setAudio(e.target.files?.[0] ?? null)}
              className="mt-2"
            />
            {form.media_url && !audio && (
              <p className="mt-2 truncate text-xs text-muted-foreground">
                Trenutno: {form.media_url}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-dashed border-border p-3">
            <Label className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4" /> Sličica (opcijsko)
            </Label>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => setThumb(e.target.files?.[0] ?? null)}
              className="mt-2"
            />
            {form.thumbnail_url && !thumb && (
              <p className="mt-2 truncate text-xs text-muted-foreground">
                Trenutno: {form.thumbnail_url}
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Prekliči
          </Button>
          <Button onClick={submit} disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {item ? "Shrani" : "Ustvari"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------- Programs admin -------------------- */

function ProgramsAdmin() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Program | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("programs")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setPrograms((data ?? []) as Program[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const del = async (id: string) => {
    if (!confirm("Izbriši program?")) return;
    const { error } = await supabase.from("programs").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Izbrisano");
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">
          Programi <span className="text-muted-foreground">({programs.length})</span>
        </h2>
        <Button
          onClick={() => {
            setEditing(null);
            setOpenForm(true);
          }}
          className="rounded-full"
        >
          <Plus className="h-4 w-4" /> Nov program
        </Button>
      </div>

      <div className="mt-4 space-y-2">
        {loading && <p className="text-sm text-muted-foreground">Nalagam…</p>}
        {programs.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-3 rounded-2xl bg-card p-3 shadow-sm"
          >
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
                {p.number_of_days} dni {p.is_premium ? "· Premium" : ""}
              </p>
              <h4 className="truncate font-display text-sm font-bold">{p.title}</h4>
              {p.description && (
                <p className="truncate text-xs text-muted-foreground">{p.description}</p>
              )}
            </div>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => {
                setEditing(p);
                setOpenForm(true);
              }}
              aria-label="Uredi"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => del(p.id)}
              aria-label="Izbriši"
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
        {!loading && programs.length === 0 && (
          <p className="text-sm text-muted-foreground">Še ni programov.</p>
        )}
      </div>

      <ProgramForm
        open={openForm}
        onClose={() => setOpenForm(false)}
        program={editing}
        onSaved={() => {
          setOpenForm(false);
          load();
        }}
      />
    </div>
  );
}

function ProgramForm({
  open,
  onClose,
  program,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  program: Program | null;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    title: "",
    slug: "",
    description: "",
    number_of_days: 7,
    is_premium: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (program) {
      setForm({
        title: program.title,
        slug: program.slug ?? "",
        description: program.description ?? "",
        number_of_days: program.number_of_days,
        is_premium: program.is_premium,
      });
    } else {
      setForm({ title: "", slug: "", description: "", number_of_days: 7, is_premium: false });
    }
  }, [program, open]);

  const submit = async () => {
    if (!form.title.trim()) return toast.error("Naslov je obvezen");
    setSaving(true);
    const payload = {
      title: form.title,
      slug: form.slug || null,
      description: form.description || null,
      number_of_days: Number(form.number_of_days) || 7,
      is_premium: form.is_premium,
    };
    const q = program
      ? supabase.from("programs").update(payload).eq("id", program.id)
      : supabase.from("programs").insert(payload);
    const { error } = await q;
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(program ? "Posodobljeno" : "Ustvarjeno");
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{program ? "Uredi program" : "Nov program"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <Label>Naslov</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <Label>Slug (opcijsko)</Label>
            <Input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
            />
          </div>
          <div>
            <Label>Opis</Label>
            <Textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div>
            <Label>Število dni</Label>
            <Input
              type="number"
              min={1}
              value={form.number_of_days}
              onChange={(e) =>
                setForm({ ...form, number_of_days: Number(e.target.value) })
              }
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.is_premium}
              onChange={(e) => setForm({ ...form, is_premium: e.target.checked })}
            />
            Premium
          </label>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Prekliči
          </Button>
          <Button onClick={submit} disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {program ? "Shrani" : "Ustvari"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
