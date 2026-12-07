<?php

namespace App\Services\Annulation;

use App\Models\Annulation;

/** Saved receipt at cancellation, independent of the document's unpaid TTC. */
final class AnnulationCredit
{
    public static function initialiser(float $montantPaye, bool $generer): array
    {
        $encaisse = round(max(0, $montantPaye));
        $avoir = $generer && $encaisse > 0;
        return [
            'montant_encaisse' => $encaisse,
            'avoir_genere' => $avoir,
            'numero_avoir' => $avoir ? Annulation::genererNumeroAvoir() : null,
            'solde_avoir' => $avoir ? $encaisse : 0,
        ];
    }

    public static function disponible(Annulation $annulation): float
    {
        // No reconstruction of historical receipts on read or on a write request.
        $reste = round(max(0, (float) $annulation->montant_encaisse
            - (float) $annulation->montant_rembourse));
        return $annulation->avoir_genere
            ? min($reste, round(max(0, (float) $annulation->solde_avoir)))
            : $reste;
    }

    public static function exigerDisponible(Annulation $annulation): float
    {
        $montant = self::disponible($annulation);
        if ($montant <= 0) {
            throw new \DomainException('Aucun paiement encaissé disponible pour un avoir ou un remboursement.');
        }
        return $montant;
    }
}
