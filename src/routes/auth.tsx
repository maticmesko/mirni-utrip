import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Okvir, Polje } from "@/carify/Vstop";
import { napakaPrijave } from "@/carify/podatki";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({ meta: [{ title: "Prijava – Carify" }, { name: "description", content: "Prijavi se v svoj račun Carify." }] }),
  component: Prijava,
});

function Prijava() {
  const navigate = useNavigate();
  const [dela, setDela] = useState(false);
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => data.session && navigate({ to: "/app", replace: true }));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => void (s && navigate({ to: "/app", replace: true })));
    return () => data.subscription.unsubscribe();
  }, [navigate]);
  const poslji = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setDela(true);
    const { error } = await supabase.auth.signInWithPassword({ email: String(f.get("email")).trim(), password: String(f.get("geslo")) });
    setDela(false);
    if (error) toast.error(napakaPrijave(error.message));
  };
  return (
    <Okvir naslov="Lepo, da si tu.">
      <form onSubmit={poslji}>
        <Polje oznaka="E-naslov" name="email" type="email" required autoComplete="email" />
        <Polje oznaka="Geslo" name="geslo" type="password" required autoComplete="current-password" />
        <button type="submit" className="cf-gumb" disabled={dela}>{dela ? "Trenutek …" : "Prijavi se"}</button>
      </form>
      <Link to="/forgot-password" className="cf-tiho">Pozabljeno geslo</Link>
      <Link to="/onboarding" className="cf-tiho">Ustvari račun</Link>
    </Okvir>
  );
}
