<?php

namespace Tests\Feature;

use App\Models\Devis;
use App\Models\OrdreTravail;
use App\Models\Facture;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

/** Isolated SQLite only: no application/production database is read or written. */
class DevisePersistenceTest extends TestCase
{
    private string $testDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->testDatabase = sys_get_temp_dir() . '/logistiga_currency_test_' . uniqid() . '.sqlite';
        touch($this->testDatabase);
        config(['database.default' => 'currency_test', 'database.connections.currency_test' => [
            'driver' => 'sqlite', 'database' => $this->testDatabase, 'prefix' => '',
        ]]);
        putenv('DB_TEST_DATABASE=currency_test');
        $this->exigerBaseDeTest();
        $this->assertSame($this->testDatabase, DB::connection()->getDatabaseName());
        foreach (['devis', 'ordres_travail', 'factures'] as $table) {
            Schema::create($table, function (Blueprint $blueprint) {
                $blueprint->id();
                $blueprint->string('devise_conversion', 3)->nullable();
                $blueprint->decimal('taux_conversion', 12, 4)->nullable();
                $blueprint->timestamps();
                $blueprint->softDeletes();
            });
        }
    }

    protected function tearDown(): void
    {
        DB::disconnect('currency_test');
        if (isset($this->testDatabase) && file_exists($this->testDatabase)) unlink($this->testDatabase);
        putenv('DB_TEST_DATABASE');
        parent::tearDown();
    }

    public function test_usd_is_saved_and_read_back_for_all_documents(): void
    {
        $this->verifyCurrency('USD', 600);
    }

    public function test_eur_is_saved_and_read_back_for_all_documents(): void
    {
        $this->verifyCurrency('EUR', 665);
    }

    private function verifyCurrency(string $currency, int $rate): void
    {
        foreach ([Devis::class, OrdreTravail::class, Facture::class] as $class) {
            $class::withoutEvents(function () use ($class, $currency, $rate) {
                $document = new $class();
                $document->fill(['devise_conversion' => $currency, 'taux_conversion' => $rate]);
                $document->save();
                $fresh = $document->fresh();
                $this->assertNotNull($fresh);
                $this->assertSame($currency, $fresh->devise_conversion);
                $this->assertEquals($rate, (float) $fresh->taux_conversion);
                $document->update(['taux_conversion' => $rate + 5]);
                $this->assertEquals($rate + 5, (float) $document->fresh()->taux_conversion);
                $document->update(['devise_conversion' => null, 'taux_conversion' => null]);
                $this->assertNull($document->fresh()->devise_conversion);
                $this->assertNull($document->fresh()->taux_conversion);
            });
        }
    }
}