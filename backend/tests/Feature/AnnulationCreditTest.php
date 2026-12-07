<?php

namespace Tests\Feature;

use App\Http\Controllers\Api\AnnulationAvoirController;
use App\Models\Annulation;
use App\Models\Facture;
use App\Models\OrdreTravail;
use App\Services\Annulation\AnnulationCredit;
use App\Services\AnnulationService;
use App\Services\Facture\FactureServiceFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AnnulationCreditTest extends TestCase
{
    private string $testDatabase;
    private AnnulationService $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->testDatabase = sys_get_temp_dir() . '/logistiga_annulation_test_' . uniqid() . '.sqlite';
        touch($this->testDatabase);
        config(['database.default' => 'annulation_test', 'database.connections.annulation_test' => [
            'driver' => 'sqlite', 'database' => $this->testDatabase, 'prefix' => '',
        ]]);
        putenv('DB_TEST_DATABASE=annulation_test');
        $this->exigerBaseDeTest();
        $this->assertSame($this->testDatabase, DB::connection()->getDatabaseName());
        foreach (['factures', 'ordres_travail'] as $name) {
            Schema::create($name, function (Blueprint $t) {
                $t->id(); $t->string('numero'); $t->unsignedBigInteger('client_id');
                $t->decimal('montant_ttc'); $t->decimal('montant_paye'); $t->string('statut');
                $t->timestamps(); $t->softDeletes();
            });
        }
        Schema::create('annulations', function (Blueprint $t) {
            $t->id(); $t->string('numero'); $t->string('type'); $t->unsignedBigInteger('document_id');
            $t->string('document_numero'); $t->unsignedBigInteger('client_id'); $t->decimal('montant');
            $t->date('date'); $t->string('motif'); $t->boolean('avoir_genere')->default(false);
            $t->string('numero_avoir')->nullable(); $t->decimal('solde_avoir')->default(0);
            $t->boolean('rembourse')->default(false); $t->decimal('montant_rembourse')->default(0);
            $t->date('date_remboursement')->nullable(); $t->timestamps();
        });
        $migration = require base_path('database/migrations/2026_12_07_000001_add_montant_encaisse_to_annulations.php');
        $migration->up();
        Schema::create('configurations', function (Blueprint $t) {
            $t->id(); $t->string('key'); $t->text('data'); $t->timestamps();
        });
        Schema::create('clients', function (Blueprint $t) { $t->id(); $t->softDeletes(); });
        Schema::create('paiements', function (Blueprint $t) {
            $t->id(); $t->unsignedBigInteger('facture_id')->nullable();
            $t->unsignedBigInteger('ordre_id')->nullable(); $t->decimal('montant');
        });
        Schema::create('mouvements_caisse', function (Blueprint $t) {
            $t->id(); $t->string('type'); $t->decimal('montant'); $t->date('date');
            foreach (['description', 'source', 'categorie', 'beneficiaire', 'mode_paiement', 'reference'] as $c) $t->string($c)->nullable();
            foreach (['banque_id', 'client_id', 'annulation_id'] as $c) $t->unsignedBigInteger($c)->nullable();
            $t->timestamps();
        });
        Schema::create('audits', function (Blueprint $t) {
            $t->id();
            foreach (['user_id', 'action', 'module', 'document_type', 'document_id', 'document_numero', 'details', 'ip_address', 'user_agent', 'old_values', 'new_values'] as $c) $t->text($c)->nullable();
            $t->timestamps();
        });
        $factory = \Mockery::mock(FactureServiceFactory::class);
        $factory->shouldReceive('mettreAJourSoldeClient')->andReturnNull();
        $this->service = new AnnulationService($factory);
    }

    protected function tearDown(): void
    {
        DB::disconnect('annulation_test');
        if (isset($this->testDatabase)) unlink($this->testDatabase);
        putenv('DB_TEST_DATABASE');
        parent::tearDown();
    }

    private function annuler(string $class, int $paye, bool $avoir = true): Annulation
    {
        return Model::withoutEvents(function () use ($class, $paye, $avoir) {
            $doc = $class::create(['numero' => 'DOC-TEST', 'client_id' => 1,
                'montant_ttc' => 1000000, 'montant_paye' => $paye, 'statut' => 'en_cours']);
            if ($paye > 0) {
                DB::table('paiements')->insert([
                    $class === Facture::class ? 'facture_id' : 'ordre_id' => $doc->id, 'montant' => $paye,
                ]);
            }
            $annulation = $class === Facture::class
                ? $this->service->annulerFacture($doc, 'Annulation test', $avoir)
                : $this->service->annulerOrdre($doc, 'Annulation test');
            $this->assertEquals($paye, DB::table('paiements')->sum('montant'));
            $this->assertSame($paye > 0 ? 1 : 0, DB::table('paiements')->count());
            $this->assertSame(0, DB::table('mouvements_caisse')->count());
            return $annulation->fresh();
        });
    }

    public function test_unpaid_invoice_never_generates_credit_even_when_requested(): void
    {
        $a = $this->annuler(Facture::class, 0);
        $this->assertFalse($a->avoir_genere);
        $this->assertNull($a->numero_avoir);
        $this->assertEquals(0, $a->solde_avoir);
        $this->assertSame(0, DB::table('configurations')->count());
    }

    public function test_unpaid_order_never_generates_credit(): void
    {
        $a = $this->annuler(OrdreTravail::class, 0);
        $this->assertFalse($a->avoir_genere);
        $this->assertEquals(0, AnnulationCredit::disponible($a));
    }

    public function test_partial_invoice_credit_is_the_receipt_not_the_ttc(): void
    {
        $a = $this->annuler(Facture::class, 200000);
        $this->assertTrue($a->avoir_genere);
        $this->assertEquals(200000, $a->solde_avoir);
        $this->assertEquals(200000, $a->montant_encaisse);
    }

    public function test_partial_order_credit_is_the_receipt_not_the_ttc(): void
    {
        $a = $this->annuler(OrdreTravail::class, 200000);
        $this->assertTrue($a->avoir_genere);
        $this->assertEquals(200000, $a->solde_avoir);
    }

    public function test_full_receipt_is_retained_without_cash_outflow(): void
    {
        $a = $this->annuler(Facture::class, 1000000);
        $this->assertEquals(1000000, $a->solde_avoir);
    }

    public function test_deferred_credit_respects_receipt_and_manual_generation(): void
    {
        $a = $this->annuler(Facture::class, 200000, false);
        $this->assertFalse($a->avoir_genere);
        $response = (new AnnulationAvoirController())->genererAvoir($a->id);
        $this->assertSame(200, $response->getStatusCode());
        $this->assertEquals(200000, $a->fresh()->solde_avoir);
        $this->assertSame(422, (new AnnulationAvoirController())->genererAvoir($a->id)->getStatusCode());
    }

    public function test_unpaid_manual_and_ensure_paths_are_refused(): void
    {
        $a = $this->annuler(Facture::class, 0);
        $controller = new AnnulationAvoirController();
        $this->assertSame(422, $controller->genererAvoir($a->id)->getStatusCode());
        $this->assertSame(422, $controller->ensureAvoirFacture(Facture::findOrFail($a->document_id))->getStatusCode());
        $this->assertFalse($a->fresh()->avoir_genere);
    }

    public function test_unpaid_refund_is_refused(): void
    {
        $a = $this->annuler(Facture::class, 0);
        $response = (new AnnulationAvoirController())->rembourser(Request::create('/', 'POST', [
            'montant' => 200000, 'mode_paiement' => 'especes',
        ]), $a->id);
        $this->assertSame(422, $response->getStatusCode());
        $this->assertSame(0, DB::table('mouvements_caisse')->count());
    }

    public function test_refund_consumes_credit_and_cannot_be_repeated(): void
    {
        $a = $this->annuler(Facture::class, 200000);
        Model::withoutEvents(function () use ($a) {
            $controller = new AnnulationAvoirController();
            $request = Request::create('/', 'POST', ['montant' => 200000, 'mode_paiement' => 'especes']);
            $this->assertSame(200, $controller->rembourser($request, $a->id)->getStatusCode());
            $this->assertEquals(0, $a->fresh()->solde_avoir);
            $this->assertEquals(0, AnnulationCredit::disponible($a->fresh()));
            $this->assertSame(422, $controller->rembourser($request, $a->id)->getStatusCode());
            $this->assertEquals(200000, DB::table('mouvements_caisse')->sum('montant'));
        });
    }

    public function test_legacy_receipts_are_not_reconstructed_or_changed(): void
    {
        $a = $this->annuler(Facture::class, 200000, false);
        $a->update(['montant_encaisse' => null]);
        $this->assertSame(422, (new AnnulationAvoirController())->genererAvoir($a->id)->getStatusCode());
        $this->assertNull($a->fresh()->montant_encaisse);
        $this->assertFalse($a->fresh()->avoir_genere);
    }
}
