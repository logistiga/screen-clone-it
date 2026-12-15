<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CaisseRecuperationController extends Controller
{
    public function store(Request $request, string $source, string $primeId): JsonResponse
    {
        if (!in_array($source, ['OPS', 'CNV', 'HORSLBV', 'GARAGE', 'GARAGE_PRIME', 'PRIME_REP', 'PRIME_TRANS'], true)) {
            return response()->json(['message' => 'Source inconnue'], 422);
        }
        try {
            return DB::transaction(function () use ($source, $primeId) {
                $refus = DB::table('primes_refusees')->where('source', $source)
                    ->where('prime_id', $primeId)->lockForUpdate()->first();
                if (!$refus) {
                    return response()->json(['message' => 'Ce bon n’est plus refusé. Actualisez la liste.'], 422);
                }
                $reference = $refus->reference;
                $decaisse = DB::table('mouvements_caisse')->where(function ($query) use ($reference) {
                    $query->where('reference', $reference)
                        ->orWhereRaw("reference LIKE ? ESCAPE '!'", [str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $reference) . '-%']);
                })->exists();
                if ($decaisse) {
                    return response()->json(['message' => 'Ce bon a déjà un décaissement et ne peut pas être récupéré.'], 422);
                }
                // Only the local refusal is removed; no source or treasury write.
                DB::table('primes_refusees')->where('source', $source)->where('prime_id', $primeId)->delete();
                Audit::log('recuperation', 'caisse_en_attente', "Récupération du bon {$source}: {$primeId}",
                    null, (array) $refus, ['refusee' => false, 'reference' => $reference]);
                return response()->json(['message' => 'Bon remis à décaisser, sans paiement.']);
            });
        } catch (\Throwable $e) {
            report($e);
            return response()->json(['message' => 'Impossible de récupérer ce bon. Aucune modification enregistrée.'], 422);
        }
    }
}
