import { describe, expect, test } from "bun:test";
import { getPaymentExoneration } from "./payment-exoneration";

const base = {
  montantHT: 1000000, montantRestant: 1190000, tauxTva: 18, tauxCss: 1,
  initialExonereTva: false, initialExonereCss: false,
  selection: { exonereTva: false, exonereCss: false, motif: "" },
};

describe("paiement : seules les nouvelles exonérations réduisent le reste", () => {
  test("un document sans TVA reste intégralement payable à 1 000 000 FCFA", () => {
    const result = getPaymentExoneration({ ...base, montantRestant: 1000000,
      initialExonereTva: true, selection: { ...base.selection, exonereTva: true } });
    expect(result.resteAPayerEffectif).toBe(1000000);
    expect(result.economieExoneration).toBe(0);
    expect(result.isExonerationValid).toBe(true);
    expect(result.payload).toBeUndefined();
  });
  test("TVA et CSS déjà exonérées : aucune deuxième déduction ni motif demandé", () => {
    const result = getPaymentExoneration({ ...base, montantRestant: 1000000,
      initialExonereTva: true, initialExonereCss: true,
      selection: { exonereTva: true, exonereCss: true, motif: "" } });
    expect(result.resteAPayerEffectif).toBe(1000000);
    expect(result.isExonerationValid).toBe(true);
    expect(result.payload).toBeUndefined();
  });
  test("CSS déjà exonérée : la TVA existante reste due", () => {
    expect(getPaymentExoneration({ ...base, montantRestant: 1180000, initialExonereCss: true,
      selection: { ...base.selection, exonereCss: true } }).resteAPayerEffectif).toBe(1180000);
  });
  test("une exonération existante ne réduit pas un solde partiellement payé", () => {
    expect(getPaymentExoneration({ ...base, montantRestant: 600000, initialExonereTva: true,
      initialExonereCss: true, selection: { exonereTva: true, exonereCss: true, motif: "" },
    }).resteAPayerEffectif).toBe(600000);
  });
  test("le vrai reste de l'OT 1 040 000 n'est pas recalculé depuis le HT 640 000", () => {
    expect(getPaymentExoneration({ ...base, montantHT: 640000, montantRestant: 1040000 })
      .resteAPayerEffectif).toBe(1040000);
  });
  test("une nouvelle TVA exonérée déduit 180 000 une seule fois et exige un motif", () => {
    const result = getPaymentExoneration({ ...base, selection: { ...base.selection, exonereTva: true } });
    expect(result.resteAPayerEffectif).toBe(1010000);
    expect(result.economieExoneration).toBe(180000);
    expect(result.isExonerationValid).toBe(false);
  });
  test("une nouvelle CSS déduit seulement 10 000 et préserve la TVA déjà exonérée", () => {
    const result = getPaymentExoneration({ ...base, montantRestant: 1010000, initialExonereTva: true,
      selection: { exonereTva: true, exonereCss: true, motif: "Marché exonéré" } });
    expect(result.resteAPayerEffectif).toBe(1000000);
    expect(result.economieExoneration).toBe(10000);
    expect(result.isExonerationValid).toBe(true);
    expect(result.payload).toEqual({ exonere_tva: true, exonere_css: true, motif_exoneration: "Marché exonéré" });
  });
  test("désélectionner une taxe déjà exonérée ne réintroduit pas cette taxe", () => {
    const result = getPaymentExoneration({ ...base, montantRestant: 1000000,
      initialExonereTva: true, initialExonereCss: true });
    expect(result.resteAPayerEffectif).toBe(1000000);
    expect(result.payload).toBeUndefined();
  });
  test("le solde ne devient jamais négatif après une nouvelle exonération", () => {
    expect(getPaymentExoneration({ ...base, montantRestant: 50000,
      selection: { ...base.selection, exonereTva: true, motif: "Exonération" } }).resteAPayerEffectif).toBe(0);
  });
});