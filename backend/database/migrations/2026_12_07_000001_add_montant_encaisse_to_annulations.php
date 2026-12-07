<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('annulations', function (Blueprint $table) {
            // Nullable: never infer or rewrite a receipt on historical cancellations.
            $table->decimal('montant_encaisse', 15, 2)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('annulations', fn (Blueprint $table) => $table->dropColumn('montant_encaisse'));
    }
};
