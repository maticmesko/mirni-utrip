import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/carify/Logo";
import { stanjePlacil } from "@/lib/placila.functions";

export const Route = createFileRoute("/pogoji")({ head: () => ({ meta: [{ title: "Pogoji uporabe – Carify" }] }), loader: () => stanjePlacil(), component: Pogoji });

function Pogoji() {
  const { vklopljena } = Route.useLoaderData();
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
      <p>Osnovne vsebine so brezplačne in časovno neomejene. Premium stane 6,99 € na mesec, doživljenjski dostop pa 89 € v enkratnem znesku. Ceni sta končni.</p>
      {!vklopljena && <p>Nakup trenutno še ni mogoč. Spodnja pravila začnejo veljati, ko ga omogočimo.</p>}
      <h2>Plačilo in obnavljanje</h2>
      <p>Plačilo varno izvede Stripe. Podatkov o plačilni kartici ne vidimo in ne hranimo. Premium se vsak mesec samodejno obnovi, dokler ga ne odpoveš. Doživljenjski dostop velja, dokler Carify deluje.</p>
      <h2>Odpoved naročnine</h2>
      <p>Naročnino lahko kadar koli odpoveš v aplikaciji: Jaz, Račun in zasebnost, Odpovej naročnino. Premium ti ostane do konca plačanega obdobja.</p>
      <h2>Odstop od nakupa in vračilo</h2>
      <p>Od nakupa lahko brez razloga odstopiš v 14 dneh. To storiš v aplikaciji pod Račun in zasebnost ali po e-pošti. Vrnemo ti celoten znesek, najpozneje v 14 dneh po prejemu zahteve in na enak način, kot je bilo plačano.</p>
      <h2>Vsebine</h2>
      <p>Posnetki, besedila in podoba Carifyja so zaščiteni. Uporabljaš jih lahko zase, ne smeš pa jih objavljati ali prodajati naprej.</p>
      <h2>Spremembe</h2>
      <p>Če bomo pogoje bistveno spremenili, te bomo o tem obvestili v aplikaciji ali po e-pošti. Za ta razmerja velja slovensko pravo.</p>
    </main>
  );
}
