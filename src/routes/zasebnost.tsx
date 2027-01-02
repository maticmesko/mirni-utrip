import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/carify/Logo";

export const Route = createFileRoute("/zasebnost")({ head: () => ({ meta: [{ title: "Zasebnost – Carify" }] }), component: Zasebnost });

function Zasebnost() {
  return (
    <main className="cf-pravno">
      <Link to="/" aria-label="Carify, na prvo stran" style={{ display: "inline-block", background: "#2F6B3C", color: "#fff", padding: "12px 18px", borderRadius: 24 }}><Logo /></Link>
      <h1>Zasebnost.</h1>
      <h2>Kdo upravlja podatke?</h2>
      <p>Five Lines Interactive, Matic Meško s.p., Borštnikova ulica 33, 2000 Maribor, Slovenija. Pišeš nam lahko na <a href="mailto:hello@carify.app">hello@carify.app</a>.</p>
      <h2>Katere podatke hranimo?</h2>
      <p>Ime, e-naslov in podatke za prijavo, odgovore iz uvodne ankete, opravljene in shranjene vaje ter paket. Potrebujemo jih, da ti lahko ponudimo osebni račun in primerne vaje. Iz odgovorov v anketi sestavimo tvoj tedenski načrt. Za izboljšanje Carifyja gledamo tudi skupne seštevke odgovorov, v katerih ni imen.</p>
      <p>Če vpišeš e-naslov na prvi strani, ga shranimo, da lahko nadaljuješ z registracijo.</p>
      <h2>Dnevnik počutja</h2>
      <p>Zapisi o počutju so občutljivi podatki, zato jih shranimo šele, ko se s tem izrecno strinjaš. V aplikaciji jih vidiš samo ti. Posamezen zapis lahko kadar koli izbrišeš. Soglasje prekličeš v aplikaciji pod Jaz, Račun in zasebnost. Tam lahko izbrišeš tudi ves dnevnik.</p>
      <h2>Pogovor s Caro</h2>
      <p>Cara je umetna inteligenca. Da ti lahko odgovori, tvoja sporočila pošljemo zunanjemu ponudniku umetne inteligence. V Carifyju pogovorov ne shranjujemo, beležimo le število sporočil na dan. Pogovor začneš šele, ko se s tem strinjaš, soglasje pa lahko kadar koli prekličeš v aplikaciji.</p>
      <h2>Mnenja</h2>
      <p>Mnenje objavimo samo s tvojim dovoljenjem in z imenom, ki ga vpišeš za objavo.</p>
      <h2>Kdo podatke obdeluje za nas?</h2>
      <p>Ponudniki gostovanja, podatkovne zbirke in umetne inteligence ter Stripe za plačila. Podatkov ne prodajamo in ne uporabljamo za oglaševanje.</p>
      <h2>Kako dolgo jih hranimo?</h2>
      <p>Dokler imaš račun. Izbrišeš ga lahko v aplikaciji pod Jaz, Račun in zasebnost. Računovodske podatke o plačilih hranimo toliko časa, kot zahteva zakon.</p>
      <h2>Tvoje pravice</h2>
      <p>Svoje podatke lahko kadar koli preneseš v aplikaciji. Zahtevaš lahko tudi vpogled, popravek, izbris in omejitev obdelave. Če meniš, da s podatki ne ravnamo prav, se lahko pritožiš Informacijskemu pooblaščencu.</p>
      <h2>Piškotki</h2>
      <p>V brskalniku shranimo samo to, kar je nujno za prijavo in za tvoje odgovore v uvodni anketi. Oglasnih piškotkov ne uporabljamo.</p>
    </main>
  );
}
