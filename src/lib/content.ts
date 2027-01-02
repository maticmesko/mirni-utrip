// Skupni tipi in pomožne funkcije za vsebine (varno za brskalnik).

export type ContentItem = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  duration_minutes: number;
  is_premium: boolean;
  is_featured: boolean;
  media_type: string;
  media_url: string | null;
  thumbnail_url: string | null;
};

export const CONTENT_COLUMNS =
  "id, title, description, category, duration_minutes, is_premium, is_featured, media_type, media_url, thumbnail_url, difficulty, subtitle, needs, day_parts, image_key, breath_pattern";

export type CategorySlug =
  | "meditacije"
  | "dihalne-vaje"
  | "spanje"
  | "zvoki"
  | "joga"
  | "raztezanje"
  | "afirmacije"
  | "programi";

const ALIASES: Record<string, CategorySlug> = {
  meditacije: "meditacije",
  meditacija: "meditacije",
  "dihalne-vaje": "dihalne-vaje",
  "dihalna-vaja": "dihalne-vaje",
  dihanje: "dihalne-vaje",
  spanje: "spanje",
  spanec: "spanje",
  zvoki: "zvoki",
  zvok: "zvoki",
  "sprostitveni-zvoki": "zvoki",
  joga: "joga",
  raztezanje: "raztezanje",
  afirmacije: "afirmacije",
  afirmacija: "afirmacije",
  programi: "programi",
  program: "programi",
};

/**
 * Baza hrani slug-e (npr. "dihalne-vaje"), admin pa oznake (npr. "Dihanje").
 * Oboje pretvori v isti slug; neznane vrednosti vrne poenostavljene.
 */
export function normalizeCategory(raw: string | null | undefined): string {
  const key = (raw ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\s_]+/g, "-");
  return ALIASES[key] ?? key;
}

export const CATEGORY_LABELS: Record<CategorySlug, string> = {
  meditacije: "Meditacija",
  "dihalne-vaje": "Dihanje",
  spanje: "Spanje",
  zvoki: "Zvoki",
  joga: "Joga",
  raztezanje: "Raztezanje",
  afirmacije: "Afirmacije",
  programi: "Program",
};

export function categoryLabel(raw: string | null | undefined): string {
  const slug = normalizeCategory(raw);
  return (CATEGORY_LABELS as Record<string, string>)[slug] ?? (raw ?? "");
}

export function isVideo(item: Pick<ContentItem, "media_type">) {
  return item.media_type === "video";
}

/** Zvoki narave se privzeto ponavljajo. */
export function isSound(item: Pick<ContentItem, "media_type" | "category">) {
  return item.media_type === "sound" || normalizeCategory(item.category) === "zvoki";
}

/** Vsebina ima posnetek, ki ga lahko predvajamo. Dihalne vaje in besedila brez posnetka ga nimajo. */
export function hasRecording(item: Pick<ContentItem, "media_url">) {
  return !!item.media_url && item.media_url.trim().length > 0;
}

type Odprta = { media_type: string; media_url?: string | null; breath_pattern?: number[] | null; zaklenjena_vaja?: boolean };
export const jeDihanje = (i: Odprta) => i.media_type === "breathing" && (!!i.zaklenjena_vaja || (i.breath_pattern?.length ?? 0) >= 3);
export const jeZapis = (i: Odprta) => i.media_type === "text";
/** Edino pravilo o tem, ali se vsebina res odpre: aplikacija, prva stran in Cara. */
export const jeOdprta = (i: Odprta) => jeDihanje(i) || jeZapis(i) || !!i.media_url?.trim();

export type KatalogVsebina = ContentItem & {
  difficulty?: string | null;
  subtitle?: string | null;
  needs?: number[] | null;
  day_parts?: string[] | null;
  image_key?: string | null;
  breath_pattern?: number[] | null;
  /** Plačljiva dihalna vaja, katere vzorca uporabnik brez dostopa ne dobi. */
  zaklenjena_vaja?: boolean;
};

/** Kar gre v brskalnik: poti do datotek nikoli, vzorec plačljive vaje pa le tistemu, ki jo sme odpreti. */
export function zaKatalog(i: KatalogVsebina, imaDostop: boolean): KatalogVsebina {
  const zaklenjena = i.is_premium && !imaDostop;
  return {
    ...i,
    media_url: hasRecording(i) ? "da" : null,
    thumbnail_url: null,
    breath_pattern: zaklenjena ? null : (i.breath_pattern ?? null),
    zaklenjena_vaja: zaklenjena && jeDihanje(i),
  };
}
