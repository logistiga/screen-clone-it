import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Gift, Banknote, CreditCard, Building2, Smartphone, AlertCircle } from "lucide-react";
import type { usePaiementModalData } from "./usePaiementModalData";
import { formatMontant, type ModePaiement, type PaiementModalProps } from "./types";

interface Props {
  documentType: PaiementModalProps["documentType"];
  data: ReturnType<typeof usePaiementModalData>;
}

export function PaiementModeFields({ documentType, data }: Props) {
  const { modePaiement, setModePaiement, availableAvoirs, totalAvoirsDisponibles,
    selectedAvoirId, handleAvoirChange, selectedAvoir, montant, banqueId, setBanqueId,
    isLoadingBanques, activeBanques, reference, setReference } = data;
  return <>
          {/* Mode de paiement */}
          <div className="space-y-3">
            <Label>Mode de paiement</Label>
            <RadioGroup value={modePaiement} onValueChange={(v) => setModePaiement(v as ModePaiement)}>
              {/* Avoir option - only for factures with available avoirs */}
              {documentType === "facture" && availableAvoirs.length > 0 && (
                <div className="flex items-center space-x-3 p-3 rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-950/50 cursor-pointer">
                  <RadioGroupItem value="Avoir" id="avoir" />
                  <Label htmlFor="avoir" className="flex items-center gap-2 cursor-pointer flex-1">
                    <Gift className="h-4 w-4 text-amber-600" />
                    <span>Utiliser un avoir</span>
                    <Badge variant="secondary" className="ml-auto bg-amber-200 text-amber-800">
                      {formatMontant(totalAvoirsDisponibles)}
                    </Badge>
                  </Label>
                </div>
              )}

              <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer">
                <RadioGroupItem value="Espèces" id="especes" />
                <Label htmlFor="especes" className="flex items-center gap-2 cursor-pointer flex-1">
                  <Banknote className="h-4 w-4 text-green-600" />
                  Espèces
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer">
                <RadioGroupItem value="Chèque" id="cheque" />
                <Label htmlFor="cheque" className="flex items-center gap-2 cursor-pointer flex-1">
                  <CreditCard className="h-4 w-4 text-blue-600" />
                  Chèque
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer">
                <RadioGroupItem value="Virement" id="virement" />
                <Label htmlFor="virement" className="flex items-center gap-2 cursor-pointer flex-1">
                  <Building2 className="h-4 w-4 text-purple-600" />
                  Virement bancaire
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer">
                <RadioGroupItem value="Mobile Money" id="mobile" />
                <Label htmlFor="mobile" className="flex items-center gap-2 cursor-pointer flex-1">
                  <Smartphone className="h-4 w-4 text-orange-600" />
                  Mobile Money
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Avoir selection */}
          {modePaiement === "Avoir" && availableAvoirs.length > 0 && (
            <div className="space-y-4 pt-2 border-t">
              <div className="space-y-2">
                <Label>Sélectionner l'avoir</Label>
                <Select value={selectedAvoirId?.toString() || ""} onValueChange={handleAvoirChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un avoir" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableAvoirs.map((avoir) => (
                      <SelectItem key={avoir.id} value={avoir.id.toString()}>
                        <div className="flex items-center justify-between w-full gap-4">
                          <span>{avoir.numero_avoir}</span>
                          <span className="text-muted-foreground">
                            Solde: {formatMontant(avoir.solde_avoir)}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedAvoir && (
                <div className="rounded-lg bg-muted/50 p-3 text-sm">
                  <p><strong>Avoir:</strong> {selectedAvoir.numero_avoir}</p>
                  <p><strong>Document annulé:</strong> {selectedAvoir.document_numero}</p>
                  <p><strong>Solde disponible:</strong> {formatMontant(selectedAvoir.solde_avoir)}</p>
                  {montant > selectedAvoir.solde_avoir && (
                    <p className="text-destructive mt-2 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      Le montant dépasse le solde de l'avoir
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Champs conditionnels pour banque */}
          {(modePaiement === "Chèque" || modePaiement === "Virement") && (
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>Banque</Label>
                <Select value={banqueId} onValueChange={setBanqueId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une banque" />
                  </SelectTrigger>
                  <SelectContent>
                    {isLoadingBanques ? (
                      <SelectItem value="loading" disabled>Chargement...</SelectItem>
                    ) : activeBanques.length === 0 ? (
                      <SelectItem value="empty" disabled>Aucune banque disponible</SelectItem>
                    ) : (
                      activeBanques.map((banque) => (
                        <SelectItem key={String(banque.id)} value={String(banque.id)}>
                          {banque.nom} {banque.numero_compte ? `(${banque.numero_compte})` : ''}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reference">
                  {modePaiement === "Chèque" ? "Numéro de chèque" : "Référence du virement"}
                </Label>
                <Input
                  id="reference"
                  placeholder={modePaiement === "Chèque" ? "Ex: CHQ-123456" : "Ex: VIR-2026-001"}
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>
          )}

          {/* Référence Mobile Money */}
          {modePaiement === "Mobile Money" && (
            <div className="space-y-2">
              <Label htmlFor="reference">Référence de la transaction</Label>
              <Input
                id="reference"
                placeholder="Ex: MM-123456789"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="font-mono"
              />
            </div>
          )}

  </>;
}
