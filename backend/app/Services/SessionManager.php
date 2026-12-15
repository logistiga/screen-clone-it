<?php

namespace App\Services;

use Illuminate\Http\Request;
use Laravel\Sanctum\Contracts\HasAbilities;
use Illuminate\Support\Facades\DB;
use Illuminate\Auth\AuthenticationException;
use App\Models\Audit;
use Laravel\Sanctum\PersonalAccessToken;
use App\Models\User;

class SessionManager
{
    /**
     * Nombre maximum de sessions actives par utilisateur
     */
    private const MAX_SESSIONS_PER_USER = 1;

    public const SESSION_TOKEN_KEY = 'auth_session_token_id';

    /**
     * Durée d'inactivité avant expiration (en minutes)
     */
    private const IDLE_TIMEOUT_MINUTES = 60;

    /**
     * Créer une nouvelle session avec métadonnées
     */
    public function createSession(User $user, Request $request, string $tokenName = 'auth-token', ?int $replacingTokenId = null): array
    {
        return DB::transaction(function () use ($user, $request, $tokenName, $replacingTokenId) {
            // Serialize logins and refreshes on the account, even on different servers.
            User::whereKey($user->id)->lockForUpdate()->firstOrFail();
            if ($replacingTokenId !== null && !$user->tokens()->whereKey($replacingTokenId)->exists()) {
                throw new AuthenticationException('Session remplacée par une nouvelle connexion.');
            }
            foreach ($user->tokens()->get() as $previous) {
                if ($previous->id !== $replacingTokenId) {
                    Audit::create([
                        'user_id' => $user->id, 'action' => 'session_replaced', 'module' => 'security',
                        'details' => 'Session fermée après une nouvelle connexion au même compte.',
                        'ip_address' => $request->ip(), 'user_agent' => $request->userAgent(),
                        'old_values' => $previous->only(['id', 'ip_address', 'device_type', 'browser', 'platform']),
                    ]);
                }
                $previous->delete();
            }
            $tokenResult = $user->createToken($tokenName);
            $token = $tokenResult->accessToken;
            $this->updateTokenMetadata($token, $request);
            if ($request->hasSession()) {
                $request->session()->put(self::SESSION_TOKEN_KEY, $token->id);
            }
            return ['token' => $tokenResult, 'accessToken' => $token,
                'plainTextToken' => $tokenResult->plainTextToken];
        });
    }

    public function hasActiveSession(User $user, Request $request): bool
    {
        $id = $this->currentTokenId($user, $request);
        return $id !== null && $user->tokens()->whereKey($id)->exists();
    }

    private function currentTokenId(User $user, ?Request $request = null): ?int
    {
        $token = $user->currentAccessToken();
        if ($token instanceof PersonalAccessToken) return $token->id;
        $request ??= request();
        $id = $request->hasSession() ? $request->session()->get(self::SESSION_TOKEN_KEY) : null;
        return is_numeric($id) ? (int) $id : null;
    }

    /**
     * Mettre à jour les métadonnées du token
     */
    public function updateTokenMetadata(PersonalAccessToken $token, Request $request): void
    {
        $userAgent = $request->userAgent() ?? 'Unknown';
        $parsedAgent = SessionDevice::parse($userAgent);

        $token->update([
            'ip_address' => $this->getClientIp($request),
            'user_agent' => substr($userAgent, 0, 500),
            'device_type' => $parsedAgent['device_type'],
            'browser' => $parsedAgent['browser'],
            'platform' => $parsedAgent['platform'],
            'last_active_at' => now(),
        ]);
    }

    /**
     * Mettre à jour la dernière activité
     * Accepte HasAbilities pour compatibilité SPA (TransientToken) et API (PersonalAccessToken)
     */
    public function updateLastActivity(HasAbilities $token): void
    {
        // Seul PersonalAccessToken a une table DB à mettre à jour
        if ($token instanceof PersonalAccessToken) {
            $token->update(['last_active_at' => now()]);
        }
        // TransientToken (SPA cookie) : pas de DB à mettre à jour, la session gère ça
    }

    /**
     * Vérifier si une session est expirée (idle timeout)
     * Accepte HasAbilities pour compatibilité SPA (TransientToken) et API (PersonalAccessToken)
     */
    public function isSessionExpired(HasAbilities $token): bool
    {
        // TransientToken (SPA cookie/session) : l'expiration est gérée par la session Laravel
        // On ne peut pas vérifier "last_active_at" en DB, donc on considère non-expiré ici
        if (!$token instanceof PersonalAccessToken) {
            return false;
        }

        // PersonalAccessToken : vérifier last_active_at en DB
        if (!$token->last_active_at) {
            return false;
        }

        return \Illuminate\Support\Carbon::parse($token->last_active_at)->addMinutes(self::IDLE_TIMEOUT_MINUTES)->isPast();
    }

    /**
     * Appliquer la limite de sessions
     */
    public function enforceSessionLimit(User $user): void
    {
        $user->tokens()->delete();
    }

    /**
     * Obtenir toutes les sessions actives d'un utilisateur
     */
    public function getActiveSessions(User $user): array
    {
        $currentTokenId = $this->currentTokenId($user);

        return $user->tokens()
            ->orderBy('last_active_at', 'desc')
            ->get()
            ->map(function ($token) use ($currentTokenId) {
                return [
                    'id' => $token->id,
                    'name' => $token->name,
                    'ip_address' => $token->ip_address,
                    'device_type' => $token->device_type ?? 'unknown',
                    'browser' => $token->browser ?? 'Unknown',
                    'platform' => $token->platform ?? 'Unknown',
                    'location' => $token->location,
                    'last_active_at' => $token->last_active_at ? \Illuminate\Support\Carbon::parse($token->last_active_at)->toIso8601String() : null,
                    'created_at' => $token->created_at->toIso8601String(),
                    'is_current' => $token->id === $currentTokenId,
                    'is_expired' => $this->isSessionExpired($token),
                ];
            })
            ->toArray();
    }

    /**
     * Révoquer une session spécifique
     */
    public function revokeSession(User $user, int $tokenId): bool
    {
        $token = $user->tokens()->find($tokenId);
        
        if (!$token) {
            return false;
        }

        // Ne pas permettre de révoquer sa propre session actuelle via cette méthode
        if ($this->currentTokenId($user) === $tokenId) {
            return false;
        }

        $token->delete();
        return true;
    }

    /**
     * Révoquer toutes les autres sessions
     */
    public function revokeOtherSessions(User $user): int
    {
        $currentTokenId = $this->currentTokenId($user);

        if (!$currentTokenId) {
            // En mode SPA cookie, on révoque tout (pas de token DB courant)
            return $user->tokens()->delete();
        }

        $count = $user->tokens()
            ->where('id', '!=', $currentTokenId)
            ->delete();

        return $count;
    }

    /**
     * Révoquer toutes les sessions (déconnexion globale)
     */
    public function revokeAllSessions(User $user): int
    {
        return $user->tokens()->delete();
    }

    /**
     * Nettoyer les sessions expirées
     */
    public function cleanupExpiredSessions(): int
    {
        $expirationTime = now()->subMinutes(self::IDLE_TIMEOUT_MINUTES);

        return PersonalAccessToken::where('last_active_at', '<', $expirationTime)
            ->delete();
    }

    /**
     * Obtenir l'IP du client
     */
    private function getClientIp(Request $request): string
    {
        // Liste des headers à vérifier (dans l'ordre de priorité)
        $headers = [
            'CF-Connecting-IP',     // Cloudflare
            'X-Forwarded-For',      // Proxy standard
            'X-Real-IP',            // Nginx
        ];

        foreach ($headers as $header) {
            $ip = $request->header($header);
            if ($ip) {
                // X-Forwarded-For peut contenir plusieurs IPs, prendre la première
                $ip = explode(',', $ip)[0];
                $ip = trim($ip);
                
                if (filter_var($ip, FILTER_VALIDATE_IP)) {
                    return $ip;
                }
            }
        }

        return $request->ip() ?? 'unknown';
    }

    /**
     * Obtenir les statistiques de sessions
     */
    public function getSessionStats(User $user): array
    {
        $sessions = $user->tokens()->get();
        
        return [
            'total_sessions' => $sessions->count(),
            'max_sessions' => self::MAX_SESSIONS_PER_USER,
            'idle_timeout_minutes' => self::IDLE_TIMEOUT_MINUTES,
            'expired_sessions' => $sessions->filter(fn($t) => $this->isSessionExpired($t))->count(),
        ];
    }
}
