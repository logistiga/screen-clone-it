import { convertirDepuisFcfa, deviseFromDocument, formatDevise, type DeviseData } from "@/lib/devise-conversion";

interface Props {
  montantTTC: number;
  value?: DeviseData;
  document?: { devise_conversion?: unknown; taux_conversion?: unknown } | null;
  compact?: boolean;
}

export function DeviseConversionSummary({ montantTTC, value, document, compact = false }: Props) {
  const devise = value ?? deviseFromDocument(document);
  if (devise.devise === "none" || !(devise.taux > 0)) return null;
  return (
    <div className={compact ? "border-b px-3 py-2 space-y-1 text-[10px]" : "border-t pt-3 space-y-1"} aria-live="polite">
      <div className="flex flex-wrap justify-between gap-2 font-semibold">
        <span>Équivalent en {devise.devise}</span>
        <span className="text-primary tabular-nums">
          {formatDevise(convertirDepuisFcfa(montantTTC, devise.taux), devise.devise)}
        </span>
      </div>
      <p className={compact ? "text-[9px] text-muted-foreground" : "text-xs text-muted-foreground"}>
        Taux utilisé : 1 {devise.devise} = {new Intl.NumberFormat("fr-FR").format(devise.taux)} FCFA
      </p>
    </div>
  );
}