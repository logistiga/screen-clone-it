import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Wallet, Gift, AlertCircle, Percent } from "lucide-react";
import ExonerationTaxesSelector from "@/components/shared/ExonerationTaxesSelector";
import { usePaiementModalData, PaiementModeFields, formatMontant, type PaiementModalProps } from "./paiement";

export function PaiementModal(props: PaiementModalProps) {
  const { open, onOpenChange, documentType, documentNumero, montantRestant, clientId,
    montantHT = 0, exonereTva: initialExonereTva = false, exonereCss: initialExonereCss = false,
    tauxTva = 18, tauxCss = 1 } = props;
  const data = usePaiementModalData(props);
  const { montant, setMontant, modePaiement, notes, setNotes, availableAvoirs,
    totalAvoirsDisponibles, isLoadingAvoirs, economieExoneration, resteAPayerEffectif,
    handleExonerationChange, maxMontantAvoir, handleSubmit, isLoading, selectedAvoirId,
    selectedAvoir, isExonerationValid } = data;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Enregistrer un paiement
          </DialogTitle>
          <DialogDescription>
            {documentType === "facture" ? "Facture" : documentType === "ordre" ? "Ordre" : "Note de débit"} <strong>{documentNumero}</strong>
            <br />
            Reste à payer: <strong className="text-primary">{formatMontant(montantRestant)}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Avoirs disponibles section */}
          {clientId && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Gift className="h-4 w-4 text-amber-600" />
                <span className="font-medium text-amber-800 dark:text-amber-400">Avoirs disponibles</span>
              </div>
              {isLoadingAvoirs ? (
                <p className="text-sm text-muted-foreground">Chargement...</p>
              ) : availableAvoirs.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-sm text-amber-700 dark:text-amber-300">
                    {availableAvoirs.length} avoir(s) disponible(s) pour un total de{" "}
                    <strong>{formatMontant(totalAvoirsDisponibles)}</strong>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {availableAvoirs.map((avoir) => (
                      <Badge 
                        key={avoir.id} 
                        variant="outline" 
                        className="bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 border-amber-300"
                      >
                        {avoir.numero_avoir}: {formatMontant(avoir.solde_avoir)}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  Aucun avoir disponible pour ce client
                </p>
              )}
            </div>
          )}

          {/* Exonération de taxes - uniquement pour factures et ordres */}
          {documentType !== "note_debut" && montantHT > 0 && modePaiement !== "Avoir" && (
            <div className="space-y-3">
              <ExonerationTaxesSelector
                onChange={handleExonerationChange}
                tauxTva={tauxTva}
                tauxCss={tauxCss}
                montantHT={montantHT}
                alreadyExonereTva={initialExonereTva}
                alreadyExonereCss={initialExonereCss}
                initialData={{
                  exonereTva: initialExonereTva,
                  exonereCss: initialExonereCss,
                  motif: "",
                }}
              />
              
              {/* Afficher le nouveau reste à payer si exonération */}
              {economieExoneration > 0 && (
                <Alert className="bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800">
                  <Percent className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-700 dark:text-green-400">
                    <strong>Nouveau reste à payer:</strong> {formatMontant(resteAPayerEffectif)}
                    <span className="text-sm ml-2">(économie: {formatMontant(economieExoneration)})</span>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Montant */}
          <div className="space-y-2">
            <Label htmlFor="montant">Montant du paiement (FCFA)</Label>
            <Input
              id="montant"
              type="number"
              value={montant || ""}
              onChange={(e) => setMontant(parseFloat(e.target.value) || 0)}
              className="text-right text-lg font-semibold"
              max={modePaiement === "Avoir" ? maxMontantAvoir : resteAPayerEffectif}
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant="link"
                size="sm"
                className="p-0 h-auto text-xs"
                onClick={() => setMontant(modePaiement === "Avoir" ? maxMontantAvoir : resteAPayerEffectif)}
              >
                {modePaiement === "Avoir" 
                  ? `Maximum de l'avoir (${formatMontant(maxMontantAvoir)})`
                  : `Payer la totalité (${formatMontant(resteAPayerEffectif)})`
                }
              </Button>
            </div>
          </div>

          <PaiementModeFields documentType={documentType} data={data} />

          {/* Notes - hide for Avoir */}
          {modePaiement !== "Avoir" && (
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optionnel)</Label>
              <Textarea
                id="notes"
                placeholder="Notes sur ce paiement..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Annuler
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={
              isLoading || 
              montant <= 0 || 
              montant > resteAPayerEffectif + 0.01 ||
              (modePaiement === "Avoir" && (!selectedAvoirId || montant > (selectedAvoir?.solde_avoir || 0))) ||
              (modePaiement !== "Avoir" && !isExonerationValid)
            } 
            className="gap-2"
          >
            {isLoading ? (
              <>
                <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Enregistrement...
              </>
            ) : (
              <>
                {modePaiement === "Avoir" ? <Gift className="h-4 w-4" /> : <Wallet className="h-4 w-4" />}
                {modePaiement === "Avoir" ? "Utiliser l'avoir" : "Enregistrer"}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
