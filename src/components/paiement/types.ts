export interface PaiementModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentType: "ordre" | "facture" | "note_debut";
  documentId: string;
  documentNumero: string;
  montantRestant: number;
  clientId?: number;
  onSuccess?: () => void;
  montantHT?: number;
  montantDejaPaye?: number;
  exonereTva?: boolean;
  exonereCss?: boolean;
  tauxTva?: number;
  tauxCss?: number;
}

export type ModePaiement = "Espèces" | "Chèque" | "Virement" | "Mobile Money" | "Avoir";

export const formatMontant = (montant: number) =>
  new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Math.round(montant)) + " FCFA";