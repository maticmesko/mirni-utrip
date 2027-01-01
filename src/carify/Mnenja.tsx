import type { JavnaMnenja } from "@/lib/mnenja.functions";

export function Mnenja({ m }: { m: JavnaMnenja }) {
  return (
    <section className="cf-mnenja">
      <h2>Kaj pravijo uporabniki?</h2>
      {m.ocena && <p className="cf-povprecje">{m.ocena.toLocaleString("sl-SI", { minimumFractionDigits: 1 })} od 5, na podlagi {m.stevilo} ocen</p>}
      <div>
        {m.izjave.map((x, i) => (
          <blockquote key={i}><p>{x.besedilo}</p><footer>{[x.ime, x.kraj].filter(Boolean).join(", ")}</footer></blockquote>
        ))}
      </div>
    </section>
  );
}
