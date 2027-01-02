import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Okvir, Polje } from "@/carify/Vstop";
import { napakaPrijave } from "@/carify/podatki";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({ meta: [{ title: "Novo geslo – Carify" }] }),
  component: NovoGeslo,
});

function NovoGeslo() {
  const navigate = useNavigate();
  const [pripravljen, setPripravljen] = useState(false);
  const [dela, setDela] = useState(false);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((e) => (e === "PASSWORD_RECOVERY" || e === "SIGNED_IN") && setPripravljen(true));
    void supabase.auth.getSession().then(({ data: s }) => s.session && setPripravljen(true));
    return () => data.subscription.unsubscribe();
  }, []);
  const poslji = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("geslo") !== f.get("ponovi")) return void toast.error("Gesli se ne ujemata.");
    setDela(true);
    const { error } = await supabase.auth.updateUser({ password: String(f.get("geslo")) });
    setDela(false);
    if (error) return void toast.error(napakaPrijave(error.message));
    toast.success("Novo geslo je shranjeno.");
    void navigate({ to: "/app", replace: true });
  };
  return (
    <Okvir naslov="Izberi novo geslo." opis={pripravljen ? undefined : "Preverjam povezavo. Če se nič ne zgodi, zahtevaj novo."}>
      <form onSubmit={poslji}>
        <Polje oznaka="Novo geslo (najmanj 8 znakov)" name="geslo" type="password" required minLength={8} autoComplete="new-password" />
        <Polje oznaka="Ponovi geslo" name="ponovi" type="password" required minLength={8} autoComplete="new-password" />
        <button type="submit" className="cf-gumb" disabled={dela || !pripravljen}>Shrani geslo</button>
      </form>
      <Link to="/forgot-password" className="cf-tiho">Zahtevaj novo povezavo</Link>
    </Okvir>
  );
}
