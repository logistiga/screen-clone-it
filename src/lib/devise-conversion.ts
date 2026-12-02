/**
 * Devise internationale affichée en équivalent sur devis / OT / factures.
 * Les montants officiels restent en FCFA ; le taux est figé sur chaque document.
 */
export type DeviseCode = "USD" | "EUR";
export type DeviseChoix = "none" | DeviseCode;

export interface DeviseData {
  devise: DeviseChoix;
  taux: number;
}

export const TAUX_DEVISE_DEFAUT: Record<DeviseCode, number> = { USD: 600, EUR: 665 };
export const SYMBOLE_DEVISE: Record<DeviseCode, string> = { USD: "$", EUR: "€" };
export const NOM_DEVISE: Record<DeviseCode, string> = {
  USD: "dollars américains (USD)",
  EUR: "euros (EUR)",
};

export const DEVISE_AUCUNE: DeviseData = { devise: "none", taux: 0 };

export function convertirDepuisFcfa(montantFcfa: number, taux: number): number {
  if (!taux || taux <= 0 || !Number.isFinite(montantFcfa)) return 0;
  return Math.round((montantFcfa / taux) * 100) / 100;
}

export function deviseToPayload(d: DeviseData): { devise_conversion: DeviseCode | null; taux_conversion: number | null } {
  if (d.devise === "none" || !(d.taux > 0)) return { devise_conversion: null, taux_conversion: null };
  return { devise_conversion: d.devise, taux_conversion: d.taux };
}

export function deviseFromDocument(doc: { devise_conversion?: unknown; taux_conversion?: unknown } | null | undefined): DeviseData {
  const code = String(doc?.devise_conversion ?? "").toUpperCase();
  if (code !== "USD" && code !== "EUR") return DEVISE_AUCUNE;
  const taux = Number(doc?.taux_conversion);
  return { devise: code, taux: taux > 0 ? taux : TAUX_DEVISE_DEFAUT[code] };
}

export function formatDevise(montant: number, code: DeviseCode): string {
  const n = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(montant);
  return `${n} ${SYMBOLE_DEVISE[code]}`;
}
