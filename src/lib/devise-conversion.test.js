import { describe, expect, it } from "vitest";
import { convertirDepuisFcfa, deviseFromDocument, deviseToPayload, TAUX_DEVISE_DEFAUT } from "./devise-conversion";

describe("devise internationale", () => {
  it("taux par défaut : 1 USD = 600 FCFA, 1 EUR = 665 FCFA", () => {
    expect(TAUX_DEVISE_DEFAUT).toEqual({ USD: 600, EUR: 665 });
  });
  it("convertit le TTC FCFA en devise", () => {
    expect(convertirDepuisFcfa(3_000_000, 600)).toBe(5000);
    expect(convertirDepuisFcfa(1_000_000, 665)).toBe(1503.76);
  });
  it("aucune devise → champs vides envoyés", () => {
    expect(deviseToPayload({ devise: "none", taux: 0 })).toEqual({ devise_conversion: null, taux_conversion: null });
  });
  it("garde le taux enregistré sur le document", () => {
    expect(deviseFromDocument({ devise_conversion: "USD", taux_conversion: "610.0000" })).toEqual({ devise: "USD", taux: 610 });
  });
  it("recharge le choix USD envoyé pour un devis à 1 000 000 FCFA", () => {
    const saved = deviseToPayload({ devise: "USD", taux: 600 });
    const restored = deviseFromDocument(JSON.parse(JSON.stringify(saved)));
    expect(restored).toEqual({ devise: "USD", taux: 600 });
    expect(convertirDepuisFcfa(1_000_000, restored.taux)).toBe(1666.67);
  });
  it("recharge le choix EUR envoyé sans modifier le taux", () => {
    const saved = deviseToPayload({ devise: "EUR", taux: 665 });
    const restored = deviseFromDocument(JSON.parse(JSON.stringify(saved)));
    expect(restored).toEqual({ devise: "EUR", taux: 665 });
    expect(convertirDepuisFcfa(1_000_000, restored.taux)).toBe(1503.76);
  });
});
