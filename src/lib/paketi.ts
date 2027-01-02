/** Oba paketa odpreta enak dostop (Premium), razlikujeta se le po obdobju plačila. */
export const PAKETA = {
  premium: { lookup: "carify_premium_mesecno_699", ime: "Carify Premium, mesečno", znesek: 699, obdobje: "month", cena: "6,99 €" },
  letno: { lookup: "carify_premium_letno_4999", ime: "Carify Premium, letno", znesek: 4999, obdobje: "year", cena: "49,99 €" },
} as const;
export type Paket = keyof typeof PAKETA;
