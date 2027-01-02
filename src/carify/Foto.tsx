/** Ozki zasloni dobijo svoj izrez: isti motiv, a dovolj pik za telefonske zaslone z gostoto 3. */
export const TELEFON = "(max-width: 480px) and (max-aspect-ratio: 4/5)";

/**
 * Fotografija prizora. `pomol` ima izrez na srednjih 40 % širine, ostali prizori na srednjih 60 %.
 * Plasti pomola: osnova (nebo), t (voda in les z drevesi), p (samo les, nad valovi).
 */
export function Foto({ ime, plast = "", pomol, je = true, takoj }: { ime: string; plast?: "" | "t" | "p"; pomol?: boolean; je?: boolean; takoj?: boolean }) {
  if (!je) return null;
  const siroka = `/carify/${ime}${plast ? `_${plast}` : ""}.webp`;
  const ozka = pomol ? `/carify/${ime}_m${plast}.webp` : `/carify/${ime}${plast ? `_${plast}` : ""}_m.webp`;
  return (
    <picture>
      <source media={TELEFON} srcSet={ozka} />
      <img src={siroka} alt="" className={pomol ? "sl-h" : "sl-s"} decoding="async" {...(takoj ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} />
    </picture>
  );
}
