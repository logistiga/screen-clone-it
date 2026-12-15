import { createContext, useContext, useEffect, useState, useCallback, ReactNode, type Context } from 'react';
import { useAuthPermissions } from './use-auth-permissions';
import { useAuthSession } from './use-auth-session';
import { useSessionRevocation } from './use-session-revocation';
import {
  fetchCurrentUser,
  loginRequest,
  logoutRequest,
  getAuthToken,
  setAuthToken,
  removeAuthToken,
  initializeCsrf,
  resetCsrf,
  isCookieAuthEnabled,
} from '@/services/api';

type NamedEntity = { name: string };

interface User {
  id: number;
  nom: string;
  email: string;
  telephone?: string;
  role: string;
  actif: boolean;
  roles?: NamedEntity[] | string[];
  permissions?: NamedEntity[] | string[];
}

interface SuspiciousLoginInfo {
  id: number;
  reasons: string[];
  location?: string;
}

interface LoginResult {
  success: boolean;
  error?: string;
  suspiciousLogin?: SuspiciousLoginInfo;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
  refreshSession: () => Promise<boolean>;
}

// Garder un contexte stable à travers les reloads HMR (évite "useAuth must be used within an AuthProvider")
const AUTH_CONTEXT_KEY = '__LOGISTIGA_AUTH_CONTEXT__';
const AuthContext: Context<AuthContextType | undefined> =
  ((globalThis as any)[AUTH_CONTEXT_KEY] as Context<AuthContextType | undefined>) ??
  createContext<AuthContextType | undefined>(undefined);
(globalThis as any)[AUTH_CONTEXT_KEY] = AuthContext;

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const clearRevokedUser = useCallback(() => setUser(null), []);
  useSessionRevocation(!!user, clearRevokedUser);
  
  const { refreshSession, updateLastActivity, stopRefreshTimer } = useAuthSession(user, setUser);

  // Vérifier la session au chargement
  const checkAuthStatus = useCallback(async () => {
    try {
      // Essayer de récupérer l'utilisateur (la session cookie sera envoyée automatiquement)
      const userData = await fetchCurrentUser();
      setUser(userData);
      updateLastActivity();
    } catch {
      // Pas de session valide, vérifier le token localStorage (fallback)
      const token = getAuthToken();
      if (token) {
        try {
          const userData = await fetchCurrentUser();
          setUser(userData);
          updateLastActivity();
        } catch {
          removeAuthToken();
          setUser(null);
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, [updateLastActivity]);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  const login = async (email: string, password: string): Promise<LoginResult> => {
    try {
      // IMPORTANT: Initialiser le CSRF AVANT le login (Sanctum SPA)
      try {
        await initializeCsrf();
      } catch (csrfError) {
        console.warn('[Auth] Échec CSRF, tentative avec Bearer token');
        // Continue anyway, le backend peut supporter Bearer token en fallback
      }

      // Appel de login
      const data = await loginRequest(email, password);

      // Extraire les infos de connexion suspecte si présentes
      const securityInfo = data?.security;
      const suspiciousLoginId = data?.suspicious_login_id;

      // Le backend renvoie toujours un token (même en mode cookie).
      // On le stocke IMMÉDIATEMENT pour garantir que /auth/user fonctionne.
      const token =
        data?.token ??
        data?.access_token ??
        data?.plainTextToken ??
        data?.plain_text_token ??
        data?.data?.token ??
        data?.data?.access_token;

      // IMPORTANT: Stocker le token AVANT d'appeler /auth/user
      // En cross-origin, les cookies SameSite=none ne marchent pas toujours
      if (token) {
        setAuthToken(token);
      }

      // Récupérer les infos utilisateur (le Bearer token sera ajouté par l'intercepteur)
      try {
        const userData = await fetchCurrentUser();
        setUser(userData);
        updateLastActivity();

        // La synchro OPS est gérée uniquement par GlobalSync (pas d'appel à la connexion)



        // Si connexion suspecte, retourner les infos pour redirection
        if (securityInfo?.suspicious && suspiciousLoginId) {
          return { 
            success: true,
            suspiciousLogin: {
              id: suspiciousLoginId,
              reasons: securityInfo.reasons || ['Connexion depuis un appareil inhabituel'],
              location: securityInfo.location,
            }
          };
        }

        return { success: true };
      } catch (verifyError: any) {
        // Échec de récupération utilisateur après login

        removeAuthToken();
        resetCsrf();
        setUser(null);

        if (verifyError?.response?.status === 401) {
          return {
            success: false,
            error: "Session invalide. Vérifiez la configuration du backend.",
          };
        }

        throw verifyError;
      }
    } catch (error: any) {
      const status = error.response?.status as number | undefined;
      const data = error.response?.data;

      const validationEmailError = typeof data === 'object' ? data?.errors?.email?.[0] : undefined;
      const backendMessage =
        typeof data === 'object'
          ? (data?.message as string | undefined) || (data?.error as string | undefined)
          : undefined;

      const message =
        validationEmailError ||
        backendMessage ||
        (status === 419
          ? 'Session CSRF expirée. Rechargez la page.'
          : status === 500
            ? 'Erreur serveur (500). Vérifiez les logs du backend.'
            : status
              ? `Erreur (${status}) lors de la connexion.`
              : 'Erreur de connexion');

      return { success: false, error: message };
    }
  };

  const logout = async () => {
    stopRefreshTimer();

    try {
      // En mode cookie (Sanctum SPA), s'assurer d'avoir un XSRF token avant POST logout
      if (isCookieAuthEnabled()) {
        try {
          await initializeCsrf();
        } catch {
          // ignore (fallback possible via Bearer token)
        }
      }

      await logoutRequest();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      removeAuthToken();
      resetCsrf();
      setUser(null);
    }
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  const { hasRole, hasPermission } = useAuthPermissions(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        updateUser,
        hasPermission,
        hasRole,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
