<?php

namespace Tests\Feature;

use App\Http\Controllers\Api\CaisseController;
use App\Services\CaisseService;
use App\Services\Caisse\CaisseMouvementService;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class CaisseRechercheTest extends TestCase
{
    private string $database;

    protected function setUp(): void
    {
        parent::setUp();
        $this->database = sys_get_temp_dir() . '/caisse_recherche_test_' . uniqid() . '.sqlite';
        touch($this->database);
        config(['database.default' => 'recherche_test', 'database.connections.recherche_test' => [
            'driver' => 'sqlite', 'database' => $this->database, 'prefix' => '',
        ]]);
        putenv('DB_TEST_DATABASE=recherche_test');
        $this->exigerBaseDeTest();
        $this->assertSame($this->database, DB::connection()->getDatabaseName());
        Schema::create('mouvements_caisse', function (Blueprint $t) {
            $t->id(); $t->string('type'); $t->string('source'); $t->integer('montant');
            $t->date('date'); $t->timestamps();
            foreach (['description', 'categorie', 'reference', 'beneficiaire', 'mode_paiement'] as $column) {
                $t->string($column)->nullable();
            }
            $t->integer('paiement_id')->nullable(); $t->integer('banque_id')->nullable();
        });
        foreach ([
            ['sortie', 'caisse', 'GARAGE-ACHAT-bc-4451', 'FOURNISSEURS INCONNUS', '2026-12-23', 'Achats Garage'],
            ['sortie', 'banque', 'GARAGE-ACHAT-bc-4451', 'FOURNISSEURS INCONNUS', '2026-12-23', 'Achats Garage'],
            ['entree', 'caisse', 'GARAGE-ACHAT-bc-4451', 'FOURNISSEURS INCONNUS', '2026-12-23', 'Autre'],
            ['sortie', 'caisse', 'GARAGE-ACHAT-bc-4451', 'FOURNISSEURS INCONNUS', '2026-12-22', 'Autre'],
        ] as [$type, $source, $reference, $beneficiaire, $date, $categorie]) {
            DB::table('mouvements_caisse')->insert(compact('type', 'source', 'reference', 'beneficiaire', 'date', 'categorie')
                + ['montant' => 28180, 'description' => 'Achat Garage (Bon de commande)']);
        }
        DB::table('mouvements_caisse')->insert([
            'type' => 'sortie', 'source' => 'caisse', 'montant' => 23500, 'date' => '2026-12-23',
            'description' => 'Achat Garage (Bon de commande) - AUTRE (N°ACH-05006)',
            'reference' => 'GARAGE-ACHAT-bc-4452-T1', 'beneficiaire' => 'AUTRE', 'categorie' => 'Achats Garage',
        ]);
    }

    protected function tearDown(): void
    {
        DB::disconnect('recherche_test');
        if (isset($this->database)) unlink($this->database);
        putenv('DB_TEST_DATABASE');
        parent::tearDown();
    }

    private function search(string $search, array $extra = []): array
    {
        $request = Request::create('/api/caisse', 'GET', $extra + ['search' => $search,
            'source' => 'caisse', 'type' => 'sortie', 'date_debut' => '2026-12-23', 'date_fin' => '2026-12-23']);
        app()->instance('request', $request);
        $controller = new CaisseController(new CaisseService(), app(CaisseMouvementService::class));
        return $controller->index($request)->getData(true);
    }

    public function test_reference_search_keeps_source_type_and_date_filters(): void
    {
        $before = DB::table('mouvements_caisse')->get()->toArray();
        $result = $this->search('GARAGE-ACHAT-bc-4451');
        $this->assertSame([1], array_column($result['data'], 'id'));
        $this->assertSame(1, $result['meta']['total']);
        $this->assertEquals($before, DB::table('mouvements_caisse')->get()->toArray());
    }

    public function test_beneficiary_search_keeps_category_filter(): void
    {
        $result = $this->search('FOURNISSEURS INCONNUS', ['categorie' => 'Achats Garage']);
        $this->assertSame([1], array_column($result['data'], 'id'));
    }

    public function test_new_bon_number_search_works_in_description(): void
    {
        $result = $this->search('ACH-05006');
        $this->assertSame([5], array_column($result['data'], 'id'));
    }

    public function test_partial_payment_reference_is_searchable(): void
    {
        $result = $this->search('GARAGE-ACHAT-bc-4452-T1');
        $this->assertSame([5], array_column($result['data'], 'id'));
    }

    public function test_existing_category_search_still_works(): void
    {
        $this->assertSame([5, 1], array_column($this->search('Achats Garage')['data'], 'id'));
    }
}