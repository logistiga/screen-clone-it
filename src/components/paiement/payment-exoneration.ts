import { roundMoney } from "@/lib/utils";
import type { ExonerationData } from "@/components/shared/ExonerationTaxesSelector";

interface PaymentExonerationInput {
  montantRestant: number;
  montantHT: number;
  tauxTva: number;
  tauxCss: number;
  initialExonereTva: boolean;
  initialExonereCss: boolean;
  selection: ExonerationData;
}

export function getPaymentExoneration(input: PaymentExonerationInput) {
  const { montantRestant, montantHT, tauxTva, tauxCss, initialExonereTva, initialExonereCss, selection } = input;
  // Le TTC enregistré exclut déjà les taxes exonérées ou non sélectionnées.
  const nouvelleTva = selection.exonereTva && !initialExonereTva;
  const nouvelleCss = selection.exonereCss && !initialExonereCss;
  const economieExoneration = roundMoney(
    montantHT * ((nouvelleTva ? tauxTva : 0) + (nouvelleCss ? tauxCss : 0)) / 100,
  );
  const hasNewExoneration = nouvelleTva || nouvelleCss;
  return {
    economieExoneration,
    resteAPayerEffectif: roundMoney(Math.max(0, montantRestant - economieExoneration)),
    isExonerationValid: !hasNewExoneration || selection.motif.trim().length > 0,
    // Ne jamais réappliquer l'exonération existante lors d'un simple paiement.
    payload: hasNewExoneration ? {
      exonere_tva: initialExonereTva || selection.exonereTva,
      exonere_css: initialExonereCss || selection.exonereCss,
      motif_exoneration: selection.motif,
    } : undefined,
  };
}