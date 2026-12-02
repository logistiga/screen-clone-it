/** Each document read uses a new cache key, including when a PDF opens in another tab. */
export function documentReadParams(method: string | undefined, url: string | undefined, now: number) {
  if ((method ?? "get").toLowerCase() !== "get") return null;
  if (!/^\/(devis|ordres-travail|factures)\/[^/?]+(?:\?.*)?$/.test(url ?? "")) return null;
  return { _document_read: now };
}