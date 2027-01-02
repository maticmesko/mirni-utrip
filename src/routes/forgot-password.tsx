import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Okvir, Polje } from "@/carify/Vstop";
import { napakaPrijave } from "@/carify/podatki";

export const Route = createFileRoute("/forgot-password")({
  ssr: false,
  head: () => ({ meta: [{ title: "Pozabljeno geslo – Carify" }] }),
  component: Pozabljeno,
});

function Pozabljeno() {
  const [dela, setDela] = useState(false);
  const [poslano, setPoslano] = useState("");
  const poslji = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email")).trim();
    setDela(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    setDela(false);
    if (error) return void toast.error(napakaPrijave(error.message));
    setPoslano(email);
  };
  return (
    <Okvir naslov={poslano ? "Preveri e-pošto." : "Pozabljeno geslo."} opis={poslano ? `Če račun z naslovom ${poslano} obstaja, smo ti poslali povezavo za novo geslo.` : "Poslali ti bomo povezavo za novo geslo."}>
      {!poslano && (
        <form onSubmit={poslji}>
          <Polje oznaka="E-naslov" name="email" type="email" required autoComplete="email" />
          <button type="submit" className="cf-gumb" disabled={dela}>{dela ? "Pošiljam …" : "Pošlji povezavo"}</button>
        </form>
      )}
      <Link to="/auth" className="cf-tiho">Nazaj na prijavo</Link>
    </Okvir>
  );
}
