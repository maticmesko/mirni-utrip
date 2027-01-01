import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/carify/Logo";

export const Route = createFileRoute("/pogoji")({ head: () => ({ meta: [{ title: "Pogoji uporabe – Carify" }] }), component: Pogoji });

function Pogoji() {
  return (
    <main className="cf-pravno">
      <Link to="/" aria-label="Carify, na prvo stran" style={{ display: "inline-block", background: "#2F6B3C", color: "#fff", padding: "12px 18px", borderRadius: 24 }}><Logo /></Link>
      <h1>Pogoji uporabe.</h1>
      <h2>Ponudnik</h2>
      <p>Carify ponuja Five Lines Interactive, Matic Meško s.p., Borštnikova ulica 33, 2000 Maribor, Slovenija, <a href="mailto:hello@carify.app">hello@carify.app</a>.</p>
      <h2>Čemu je Carify namenjen?</h2>
      <p>Carify ponuja vodene meditacije, dihalne vaje, zvoke in dnevnik počutja. Ni zdravstvena storitev in ne nadomešča zdravnika ali terapije. Če ti med dihalno vajo postane slabo ali se ti zvrti, jo prekini. Zvokov in vaj ne uporabljaj med vožnjo.</p>
      <h2>Cara</h2>
      <p>Cara je umetna inteligenca in se lahko zmoti. Ne postavlja diagnoz in ni namenjena pomoči v stiski. Če si v stiski, pokliči 116 123, v nujnem primeru pa 112.</p>
      <h2>Račun</h2>
      <p>Za račun potrebuješ veljaven e-naslov. Geslo hrani zase. Račun je namenjen eni osebi.</p>
      <h2>Brezplačni in plačljivi paketi</h2>
      <p>Osnovne vsebine so brezplačne. Plačil za Premium trenutno še ne sprejemamo. Pogoje plačila, odpovedi in odstopa od nakupa bomo objavili tukaj, preden bo nakup mogoč.</p>
      <h2>Vsebine</h2>
      <p>Posnetki, besedila in podoba Carifyja so zaščiteni. Uporabljaš jih lahko zase, ne smeš pa jih objavljati ali prodajati naprej.</p>
      <h2>Spremembe</h2>
      <p>Če bomo pogoje bistveno spremenili, te bomo o tem obvestili v aplikaciji ali po e-pošti. Za ta razmerja velja slovensko pravo.</p>
    </main>
  );
}
