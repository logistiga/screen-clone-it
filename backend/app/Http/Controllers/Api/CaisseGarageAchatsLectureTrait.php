<?php

namespace App\Http\Controllers\Api;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Lecture Garage et statuts locaux, sans écriture sur les sources. */
trait CaisseGarageAchatsLectureTrait
{

    private function fetchAllValidated(?string $search, string $fournisseurFilter): \Illuminate\Support\Collection
    {
        $allItems = collect();
        $hasFournisseursTable = Schema::connection('garage')->hasTable('fournisseurs');

        if (Schema::connection('garage')->hasTable('bon_commandes')) {
            $allItems = $allItems->merge($this->fetchBonCommandes($search, $fournisseurFilter, $hasFournisseursTable));
        }
        if (Schema::connection('garage')->hasTable('achat_pneus')) {
            $allItems = $allItems->merge($this->fetchAchatPneus($search, $fournisseurFilter, $hasFournisseursTable));
        }
        if (Schema::connection('garage')->hasTable('achats_divers')) {
            $allItems = $allItems->merge($this->fetchAchatsDivers($search, $fournisseurFilter, $hasFournisseursTable));
        }

        return $allItems;
    }

    private function fetchBonCommandes(?string $search, string $fournisseurFilter, bool $hasFournisseursTable): \Illuminate\Support\Collection
    {
        $query = DB::connection('garage')->table('bon_commandes')->whereIn('bon_commandes.statut', ['validé', 'validated']);

        if ($hasFournisseursTable) {
            $query->leftJoin('fournisseurs', 'bon_commandes.fournisseur_id', '=', 'fournisseurs.id');
        }

        $query->select([
            'bon_commandes.id', 'bon_commandes.numero',
            'bon_commandes.date_commande as date', 'bon_commandes.montant_total as montant', 'bon_commandes.created_at',
            DB::raw($hasFournisseursTable ? 'fournisseurs.raison_sociale as fournisseur_nom' : 'NULL as fournisseur_nom'),
        ]);

        $query = $this->applyFournisseurFilter($query, $fournisseurFilter, $hasFournisseursTable);

        if ($search) {
            $query->where(function ($q) use ($search, $hasFournisseursTable) {
                $q->where('bon_commandes.numero', 'like', "%{$search}%");
                if ($hasFournisseursTable) {
                    $q->orWhere('fournisseurs.raison_sociale', 'like', "%{$search}%");
                }
            });
        }

        return $query->get()->map(fn($row) => (object) [
            'id' => 'bc-' . $row->id, 'type' => 'Bon de commande', 'type_key' => 'bon_commande',
            'numero' => $row->numero, 'beneficiaire' => $row->fournisseur_nom, 'fournisseur_nom' => $row->fournisseur_nom,
            'date' => $row->date, 'montant' => (float) $row->montant, 'designation' => $row->numero,
            'created_at' => $row->created_at, 'source' => 'GARAGE',
        ]);
    }

    private function fetchAchatPneus(?string $search, string $fournisseurFilter, bool $hasFournisseursTable): \Illuminate\Support\Collection
    {
        $query = DB::connection('garage')->table('achat_pneus')->whereIn('achat_pneus.statut', ['valide', 'validated']);

        if ($hasFournisseursTable) {
            $query->leftJoin('fournisseurs', 'achat_pneus.fournisseur_id', '=', 'fournisseurs.id');
        }

        $query->select([
            'achat_pneus.id', 'achat_pneus.date_achat as date', 'achat_pneus.marque', 'achat_pneus.dimension',
            'achat_pneus.quantite', 'achat_pneus.montant_total as montant', 'achat_pneus.created_at',
            DB::raw($hasFournisseursTable ? 'fournisseurs.raison_sociale as fournisseur_nom' : 'NULL as fournisseur_nom'),
        ]);

        $query = $this->applyFournisseurFilter($query, $fournisseurFilter, $hasFournisseursTable);

        if ($search) {
            $query->where(function ($q) use ($search, $hasFournisseursTable) {
                $q->where('achat_pneus.marque', 'like', "%{$search}%")
                  ->orWhere('achat_pneus.dimension', 'like', "%{$search}%");
                if ($hasFournisseursTable) {
                    $q->orWhere('fournisseurs.raison_sociale', 'like', "%{$search}%");
                }
            });
        }

        return $query->get()->map(fn($row) => (object) [
            'id' => 'pn-' . $row->id, 'type' => 'Achat pneu', 'type_key' => 'achat_pneu',
            'numero' => null, 'beneficiaire' => $row->fournisseur_nom, 'fournisseur_nom' => $row->fournisseur_nom,
            'date' => $row->date, 'montant' => (float) $row->montant,
            'designation' => ($row->marque ?? '') . ' ' . ($row->dimension ?? '') . ' (x' . ($row->quantite ?? 1) . ')',
            'created_at' => $row->created_at, 'source' => 'GARAGE',
        ]);
    }

    private function fetchAchatsDivers(?string $search, string $fournisseurFilter, bool $hasFournisseursTable): \Illuminate\Support\Collection
    {
        $query = DB::connection('garage')->table('achats_divers')->whereIn('achats_divers.statut', ['valide', 'validated']);

        if ($hasFournisseursTable) {
            $query->leftJoin('fournisseurs', 'achats_divers.fournisseur_id', '=', 'fournisseurs.id');
        }

        $query->select([
            'achats_divers.id', 'achats_divers.numero', 'achats_divers.date_achat as date',
            'achats_divers.montant_total as montant', 'achats_divers.created_at',
            DB::raw($hasFournisseursTable ? 'fournisseurs.raison_sociale as fournisseur_nom' : 'NULL as fournisseur_nom'),
        ]);

        $query = $this->applyFournisseurFilter($query, $fournisseurFilter, $hasFournisseursTable);

        if ($search) {
            $query->where(function ($q) use ($search, $hasFournisseursTable) {
                $q->where('achats_divers.numero', 'like', "%{$search}%");
                if ($hasFournisseursTable) {
                    $q->orWhere('fournisseurs.raison_sociale', 'like', "%{$search}%");
                }
            });
        }

        return $query->get()->map(fn($row) => (object) [
            'id' => 'div-' . $row->id, 'type' => 'Achat divers', 'type_key' => 'achat_divers',
            'numero' => $row->numero, 'beneficiaire' => $row->fournisseur_nom, 'fournisseur_nom' => $row->fournisseur_nom,
            'date' => $row->date, 'montant' => (float) $row->montant, 'designation' => $row->numero,
            'created_at' => $row->created_at, 'source' => 'GARAGE',
        ]);
    }

    public function getAchatForDecaissement(string $itemId): ?object
    {
        if (!$this->isAvailable()) return null;
        return $this->fetchAllValidated(null, 'all')->firstWhere('id', $itemId);
    }

    private function attachAchatDecaissementStatus(\Illuminate\Support\Collection $items): \Illuminate\Support\Collection
    {
        if ($items->isEmpty()) return $items;

        $refs = $items->map(fn($i) => CaisseGarageController::buildRef($i->id))->toArray();

        // On ne filtre PAS sur la catégorie : elle peut être personnalisée lors du décaissement.
        // La référence GARAGE-ACHAT-{id} (ou suffixée -T1/-T2 pour partiels) est unique.
        $mouvementsBruts = DB::table('mouvements_caisse')
            ->where(function ($q) use ($refs) {
                $q->whereIn('reference', $refs);
                foreach ($refs as $ref) {
                    $q->orWhere('reference', 'like', $ref . '-T%');
                }
            })
            ->get(['id', 'reference', 'date', 'mode_paiement']);

        // Indexer par référence de base (en retirant le suffixe -T{n} éventuel).
        // On garde le 1er mouvement trouvé par achat (suffit pour marquer "décaissé").
        $mouvements = $mouvementsBruts->keyBy(function ($m) {
            return preg_replace('/-T\d+$/', '', $m->reference);
        });

        $refusees = DB::table('primes_refusees')->whereIn('reference', $refs)->pluck('reference')->toArray();

        return $items->map(function ($item) use ($mouvements, $refusees) {
            $ref = CaisseGarageController::buildRef($item->id);
            $mouvement = $mouvements[$ref] ?? null;
            $item->decaisse = $mouvement !== null;
            $item->mouvement_id = $mouvement?->id;
            $item->date_decaissement = $mouvement?->date;
            $item->mode_paiement_decaissement = $mouvement?->mode_paiement;
            $item->refusee = in_array($ref, $refusees);
            return $item;
        });
    }
}
