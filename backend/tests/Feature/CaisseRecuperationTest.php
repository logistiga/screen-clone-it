<?php

namespace Tests\Feature;

use App\Http\Controllers\Api\CaisseRecuperationController;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class CaisseRecuperationTest extends TestCase
{
    private string $database;

    protected function setUp(): void
    {
        parent::setUp();
        $this->database = sys_get_temp_dir() . '/caisse_recovery_test_' . uniqid() . '.sqlite';
        touch($this->database);
        config(['database.default' => 'recovery_test', 'database.connections.recovery_test' => [
            'driver' => 'sqlite', 'database' => $this->database, 'prefix' => '',
        ]]);
        putenv('DB_TEST_DATABASE=recovery_test');
        $this->exigerBaseDeTest();
        $this->assertSame($this->database, DB::connection()->getDatabaseName());
        Schema::create('primes_refusees', function (Blueprint $t) {
            $t->id(); $t->string('prime_id'); $t->string('source'); $t->string('reference');
            $t->string('motif')->nullable(); $t->timestamps();
        });
        Schema::create('mouvements_caisse', function (Blueprint $t) {
            $t->id(); $t->string('reference'); $t->integer('montant');
        });
        Schema::create('audits', function (Blueprint $t) {
            $t->id(); $t->unsignedBigInteger('user_id')->nullable();
            foreach (['action', 'module', 'details', 'document_type', 'document_id', 'document_numero',
                'ip_address', 'user_agent', 'old_values', 'new_values'] as $field) {
                $t->text($field)->nullable();
            }
            $t->timestamps();
        });
        DB::table('primes_refusees')->insert(['prime_id' => 'bc_42', 'source' => 'GARAGE',
            'reference' => 'GARAGE-ACHAT-bc_42', 'motif' => 'Erreur de refus']);
        DB::table('mouvements_caisse')->insert(['reference' => 'AUTRE', 'montant' => 8400]);
    }

    protected function tearDown(): void
    {
        DB::disconnect('recovery_test');
        if (isset($this->database)) unlink($this->database);
        putenv('DB_TEST_DATABASE');
        parent::tearDown();
    }

    private function recover(string $source = 'GARAGE', string $id = 'bc_42'): int
    {
        return (new CaisseRecuperationController())->store(Request::create('/', 'POST'), $source, $id)->getStatusCode();
    }

    public function test_recovery_removes_only_selected_refusal_without_payment(): void
    {
        DB::table('primes_refusees')->insert(['prime_id' => 'bc_43', 'source' => 'GARAGE', 'reference' => 'GARAGE-ACHAT-bc_43']);
        $before = DB::table('mouvements_caisse')->get()->toArray();
        $this->assertSame(200, $this->recover());
        $this->assertSame(1, DB::table('primes_refusees')->count());
        $this->assertSame('bc_43', DB::table('primes_refusees')->value('prime_id'));
        $this->assertEquals($before, DB::table('mouvements_caisse')->get()->toArray());
        $audit = DB::table('audits')->first();
        $this->assertSame('recuperation', $audit->action);
        $this->assertSame('Erreur de refus', json_decode($audit->old_values, true)['motif']);
    }

    public function test_repeat_recovery_is_refused(): void
    {
        $this->assertSame(200, $this->recover());
        $this->assertSame(422, $this->recover());
        $this->assertSame(1, DB::table('audits')->count());
    }

    public function test_paid_item_cannot_be_recovered(): void
    {
        DB::table('mouvements_caisse')->insert(['reference' => 'GARAGE-ACHAT-bc_42', 'montant' => 8400]);
        $this->assertSame(422, $this->recover());
        $this->assertSame(1, DB::table('primes_refusees')->count());
    }

    public function test_partial_payment_cannot_be_recovered(): void
    {
        DB::table('mouvements_caisse')->insert(['reference' => 'GARAGE-ACHAT-bc_42-1', 'montant' => 4000]);
        $this->assertSame(422, $this->recover());
    }

    public function test_source_cannot_target_another_source(): void
    {
        $this->assertSame(422, $this->recover('OPS'));
        $this->assertSame(422, $this->recover('UNKNOWN'));
        $this->assertSame(1, DB::table('primes_refusees')->count());
    }

    public function test_reference_underscore_does_not_match_another_item(): void
    {
        DB::table('mouvements_caisse')->insert(['reference' => 'GARAGE-ACHAT-bcX42-1', 'montant' => 4000]);
        $this->assertSame(200, $this->recover());
    }

    public function test_each_source_recovers_its_own_refusal(): void
    {
        foreach (['OPS', 'CNV', 'HORSLBV', 'GARAGE_PRIME', 'PRIME_REP', 'PRIME_TRANS'] as $source) {
            DB::table('primes_refusees')->insert(['prime_id' => '42', 'source' => $source, 'reference' => $source . '-42']);
            $this->assertSame(200, $this->recover($source, '42'));
        }
        $this->assertSame(1, DB::table('primes_refusees')->count());
    }

    public function test_audit_failure_rolls_back_recovery(): void
    {
        Schema::drop('audits');
        $this->assertSame(422, $this->recover());
        $this->assertSame(1, DB::table('primes_refusees')->count());
    }
}
