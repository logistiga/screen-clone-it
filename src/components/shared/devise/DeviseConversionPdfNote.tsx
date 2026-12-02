import { formatMontant } from "@/data/mockData";
import { convertirDepuisFcfa, deviseFromDocument, formatDevise, NOM_DEVISE } from "@/lib/devise-conversion";

interface Props {
  document: { devise_conversion?: unknown; taux_conversion?: unknown } | null | undefined;
  montantTTC: number;
}

/** Encadré imprimé sous le récapitulatif quand le document a une devise internationale. */
export function DeviseConversionPdfNote({ document, montantTTC }: Props) {
  const d = deviseFromDocument(document);
  if (d.devise === "none") return null;
  const montant = convertirDepuisFcfa(montantTTC, d.taux);
  return (
    <div className="mb-3 p-2 border border-primary/40 bg-primary/5 rounded text-xs break-inside-avoid">
      <p className="font-bold text-primary">RÈGLEMENT INTERNATIONAL ({d.devise})</p>
      <p>
        Montant équivalent : <span className="font-bold">{formatDevise(montant, d.devise)}</span>
      </p>
      <p className="text-[10px] text-muted-foreground">
        La valeur en {NOM_DEVISE[d.devise]} est calculée sur la base de 1 {d.devise} ={" "}
        {new Intl.NumberFormat("fr-FR").format(d.taux)} FCFA, soit {formatMontant(montantTTC)} TTC. Le montant en FCFA fait foi.
      </p>
    </div>
  );
}
