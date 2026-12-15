<?php

namespace Tests\Feature;

use App\Http\Middleware\SessionActivityTracker;
use App\Models\User;
use App\Services\SessionManager;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Session\ArraySessionHandler;
use Illuminate\Session\Store;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\PersonalAccessToken;
use Laravel\Sanctum\TransientToken;
use Tests\TestCase;

class SingleSessionTest extends TestCase
{
    private string $database;
    private SessionManager $manager;
    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->database = sys_get_temp_dir() . '/logistiga_session_test_' . uniqid() . '.sqlite';
        touch($this->database);
        config(['database.default' => 'session_test', 'database.connections.session_test' => [
            'driver' => 'sqlite', 'database' => $this->database, 'prefix' => '',
        ], 'session.driver' => 'array', 'cache.default' => 'array']);
        putenv('DB_TEST_DATABASE=session_test');
        $this->exigerBaseDeTest();
        $this->assertSame($this->database, DB::connection()->getDatabaseName());
        Schema::create('users', function (Blueprint $t) {
            $t->id(); $t->string('nom'); $t->string('email'); $t->string('password'); $t->timestamps();
        });
        Schema::create('personal_access_tokens', function (Blueprint $t) {
            $t->id(); $t->morphs('tokenable'); $t->string('name'); $t->string('token', 64)->unique();
            $t->text('abilities')->nullable(); $t->timestamp('last_used_at')->nullable();
            $t->timestamp('expires_at')->nullable(); $t->timestamp('last_active_at')->nullable();
            foreach (['ip_address', 'user_agent', 'device_type', 'browser', 'platform', 'location'] as $field) {
                $t->string($field)->nullable();
            }
            $t->timestamps();
        });
        Schema::create('audits', function (Blueprint $t) {
            $t->id(); $t->unsignedBigInteger('user_id')->nullable();
            foreach (['action', 'module', 'details', 'ip_address', 'user_agent', 'old_values', 'new_values'] as $field) {
                $t->text($field)->nullable();
            }
            $t->timestamps();
        });
        $this->user = User::create(['nom' => 'Test', 'email' => 'session@example.test', 'password' => 'test-password']);
        $this->manager = new SessionManager();
        Route::get('/session-test', fn () => response()->json(['ok' => true]))
            ->middleware(['auth:sanctum', SessionActivityTracker::class]);
    }

    protected function tearDown(): void
    {
        DB::disconnect('session_test');
        if (isset($this->database)) unlink($this->database);
        putenv('DB_TEST_DATABASE');
        parent::tearDown();
    }

    private function request(): Request
    {
        $request = Request::create('/auth/login', 'POST', [], [], [], ['REMOTE_ADDR' => '127.0.0.1']);
        $store = new Store('session-test', new ArraySessionHandler(120));
        $store->start();
        $request->setLaravelSession($store);
        return $request;
    }

    public function test_second_login_revokes_old_token_and_logs_device(): void
    {
        $first = $this->manager->createSession($this->user, $this->request());
        $second = $this->manager->createSession($this->user, $this->request());
        $this->assertNull(PersonalAccessToken::findToken($first['plainTextToken']));
        $this->assertNotNull(PersonalAccessToken::findToken($second['plainTextToken']));
        $this->assertSame(1, $this->user->tokens()->count());
        $this->assertSame(1, $this->manager->getSessionStats($this->user)['max_sessions']);
        $audit = DB::table('audits')->where('action', 'session_replaced')->first();
        $this->assertSame($first['accessToken']->id, json_decode($audit->old_values, true)['id']);
        $this->assertStringNotContainsString($first['plainTextToken'], $audit->old_values);
    }

    public function test_old_bearer_cannot_reach_protected_route(): void
    {
        $first = $this->manager->createSession($this->user, $this->request());
        $second = $this->manager->createSession($this->user, $this->request());
        Auth::forgetGuards();
        $this->withToken($first['plainTextToken'])->getJson('/session-test')->assertUnauthorized();
        Auth::forgetGuards();
        $this->withToken($second['plainTextToken'])->getJson('/session-test')->assertOk()->assertJson(['ok' => true]);
    }

    public function test_old_cookie_is_rejected_but_new_cookie_is_active(): void
    {
        $old = $this->request(); $new = $this->request();
        $this->manager->createSession($this->user, $old);
        $this->manager->createSession($this->user, $new);
        $this->user->withAccessToken(new TransientToken());
        foreach ([$old, $new] as $request) $request->setUserResolver(fn () => $this->user);
        $tracker = new SessionActivityTracker($this->manager);
        $response = $tracker->handle($old, fn () => response()->json(['ok' => true]));
        $this->assertSame(401, $response->getStatusCode());
        $this->assertSame('session_replaced', json_decode($response->getContent(), true)['error']);
        $this->assertSame(200, $tracker->handle($new, fn () => response()->json(['ok' => true]))->getStatusCode());
    }

    public function test_legacy_cookie_cannot_bypass_the_session_check(): void
    {
        $request = $this->request();
        $this->manager->createSession($this->user, $this->request());
        $this->user->withAccessToken(new TransientToken());
        $this->assertFalse($this->manager->hasActiveSession($this->user, $request));
    }

    public function test_refresh_preserves_cookie_binding_and_invalidates_old_token(): void
    {
        $request = $this->request();
        $first = $this->manager->createSession($this->user, $request);
        $second = $this->manager->createSession($this->user, $request, 'auth-token-refreshed', $first['accessToken']->id);
        $this->assertSame($second['accessToken']->id, $request->session()->get(SessionManager::SESSION_TOKEN_KEY));
        $this->assertSame(1, $this->user->tokens()->count());
        $this->assertNull(PersonalAccessToken::findToken($first['plainTextToken']));
        $this->assertSame(0, DB::table('audits')->count());
    }

    public function test_stale_refresh_cannot_replace_the_new_login(): void
    {
        $first = $this->manager->createSession($this->user, $this->request());
        $second = $this->manager->createSession($this->user, $this->request());
        try {
            $this->manager->createSession($this->user, $this->request(), 'auth-token-refreshed', $first['accessToken']->id);
            $this->fail('An obsolete refresh must not recreate a session.');
        } catch (AuthenticationException) {
            $this->assertNotNull(PersonalAccessToken::findToken($second['plainTextToken']));
            $this->assertSame(1, $this->user->tokens()->count());
        }
    }

    public function test_failed_login_creation_rolls_back_revocation(): void
    {
        $first = $this->manager->createSession($this->user, $this->request());
        $manager = new class extends SessionManager {
            public function updateTokenMetadata(PersonalAccessToken $token, Request $request): void
            {
                throw new \RuntimeException('Simulated metadata failure');
            }
        };
        try {
            $manager->createSession($this->user, $this->request());
            $this->fail('The failure must roll back.');
        } catch (\RuntimeException) {
            $this->assertNotNull(PersonalAccessToken::findToken($first['plainTextToken']));
            $this->assertSame(0, DB::table('audits')->count());
        }
    }

    public function test_other_accounts_are_not_disconnected(): void
    {
        $other = User::create(['nom' => 'Other', 'email' => 'other@example.test', 'password' => 'test-password']);
        $token = $this->manager->createSession($other, $this->request());
        $this->manager->createSession($this->user, $this->request());
        $this->manager->createSession($this->user, $this->request());
        $this->assertNotNull(PersonalAccessToken::findToken($token['plainTextToken']));
    }

    public function test_cookie_session_survives_revoke_others_and_is_marked_current(): void
    {
        $request = $this->request();
        $token = $this->manager->createSession($this->user, $request);
        $this->app->instance('request', $request);
        $this->user->withAccessToken(new TransientToken());
        $this->assertSame(0, $this->manager->revokeOtherSessions($this->user));
        $this->assertTrue($this->manager->hasActiveSession($this->user, $request));
        $this->assertTrue($this->manager->getActiveSessions($this->user)[0]['is_current']);
        $this->assertFalse($this->manager->revokeSession($this->user, $token['accessToken']->id));
    }
}