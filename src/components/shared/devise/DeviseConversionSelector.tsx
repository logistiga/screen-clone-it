import { Globe } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { formatMontant } from "@/data/mockData";
import {
  convertirDepuisFcfa, formatDevise, TAUX_DEVISE_DEFAUT,
  type DeviseChoix, type DeviseData,
} from "@/lib/devise-conversion";

interface Props {
  value: DeviseData;
  onChange: (next: DeviseData) => void;
  montantTTC: number;
}

const OPTIONS: { value: DeviseChoix; label: string }[] = [
  { value: "none", label: "FCFA uniquement" },
  { value: "USD", label: "Dollar ($)" },
  { value: "EUR", label: "Euro (€)" },
];

export function DeviseConversionSelector({ value, onChange, montantTTC }: Props) {
  const choisir = (devise: DeviseChoix) =>
    onChange(devise === "none" ? { devise, taux: 0 } : { devise, taux: TAUX_DEVISE_DEFAUT[devise] });

  return (
    <div className="rounded-lg border p-4 space-y-3">
      <div className="flex items-center gap-2 font-medium">
        <Globe className="h-4 w-4 text-primary" />
        Client international — équivalent en devise
      </div>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Devise d'équivalence">
        {OPTIONS.map((o) => (
          <Button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value.devise === o.value}
            variant={value.devise === o.value ? "default" : "outline"}
            size="sm"
            onClick={() => choisir(o.value)}
          >
            {o.label}
          </Button>
        ))}
      </div>
      {value.devise !== "none" && (
        <div className="grid gap-3 sm:grid-cols-2 items-end">
          <div className="space-y-1">
            <Label htmlFor="taux-devise">Taux fixe : 1 {value.devise} = … FCFA</Label>
            <Input
              id="taux-devise"
              type="number"
              min={1}
              step="0.01"
              value={value.taux || ""}
              onChange={(e) => onChange({ ...value, taux: Number(e.target.value) || 0 })}
            />
          </div>
          <div className="text-sm rounded-md bg-muted p-2">
            {formatMontant(montantTTC)} ≈{" "}
            <span className="font-semibold">{formatDevise(convertirDepuisFcfa(montantTTC, value.taux), value.devise)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
