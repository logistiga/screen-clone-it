<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Devise internationale (USD/EUR) affichée en équivalent sur les PDF.
 * Les montants officiels restent en FCFA ; le taux est figé par document.
 */
return new class extends Migration
{
    private array $tables = ['devis', 'ordres_travail', 'factures'];

    public function up(): void
    {
        foreach ($this->tables as $t) {
            if (!Schema::hasTable($t)) continue;
            Schema::table($t, function (Blueprint $table) use ($t) {
                if (!Schema::hasColumn($t, 'devise_conversion')) {
                    $table->string('devise_conversion', 3)->nullable();
                }
                if (!Schema::hasColumn($t, 'taux_conversion')) {
                    $table->decimal('taux_conversion', 12, 4)->nullable();
                }
            });
        }
    }

    public function down(): void
    {
        foreach ($this->tables as $t) {
            if (!Schema::hasTable($t)) continue;
            Schema::table($t, function (Blueprint $table) use ($t) {
                foreach (['devise_conversion', 'taux_conversion'] as $c) {
                    if (Schema::hasColumn($t, $c)) $table->dropColumn($c);
                }
            });
        }
    }
};
