import { useCallback, useEffect, useRef, type Dispatch, type SetStateAction } from 'react';
import { isAxiosError } from 'axios';
import { fetchCurrentUser, refreshTokenRequest, getAuthToken, setAuthToken, removeAuthToken, resetCsrf, isCookieAuthEnabled, type AuthUserPayload } from '@/services/api/auth.api';

const TOKEN_REFRESH_INTERVAL_MS = 30 * 60 * 1000;
const INACTIVITY_THRESHOLD_MS = 60 * 60 * 1000;

export function useAuthSession(user: AuthUserPayload | null, setUser: Dispatch<SetStateAction<AuthUserPayload | null>>) {
  // Refs pour le tracking d'activité et les timers
  const lastActivityRef = useRef<number>(Date.now());
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isRefreshingRef = useRef<boolean>(false);

  // Mettre à jour le timestamp de dernière activité
  const updateLastActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
  }, []);

  // Vérifier si l'utilisateur est actif récemment
  const isUserActive = useCallback(() => {
    return Date.now() - lastActivityRef.current < INACTIVITY_THRESHOLD_MS;
  }, []);

  // Rafraîchir la session
  const refreshSession = useCallback(async (): Promise<boolean> => {
    // Éviter les appels simultanés
    if (isRefreshingRef.current) {
      return false;
    }

    // Ne pas rafraîchir si l'utilisateur est inactif
    if (!isUserActive()) {
      console.log('[Auth] Utilisateur inactif, skip du refresh');
      return false;
    }

    // En mode cookie/session, pas besoin de refresh token : on revalide juste l'utilisateur.
    if (isCookieAuthEnabled()) {
      isRefreshingRef.current = true;
      try {
        const userData = await fetchCurrentUser();
        setUser(userData);
        return true;
      } catch (error) {
        console.error('[Auth] Erreur session cookie:', error);
        if ((isAxiosError(error) ? error.response?.status : undefined) === 401) {
          removeAuthToken();
          resetCsrf();
          setUser(null);
        }
        return false;
      } finally {
        isRefreshingRef.current = false;
      }
    }

    // Mode Bearer token
    const token = getAuthToken();
    if (!token) {
      return false;
    }

    isRefreshingRef.current = true;

    try {
      const refreshData = await refreshTokenRequest();
      if (refreshData?.token) {
        setAuthToken(refreshData.token);
      }

      console.log('[Auth] Token rafraîchi avec succès');

      const userData = await fetchCurrentUser();
      setUser(userData);

      return true;
    } catch (error) {
      console.error('[Auth] Erreur lors du rafraîchissement:', error);
      if ((isAxiosError(error) ? error.response?.status : undefined) === 401) {
        removeAuthToken();
        resetCsrf();
        setUser(null);
      }
      return false;
    } finally {
      isRefreshingRef.current = false;
    }
  }, [isUserActive]);

  // Démarrer le timer de refresh automatique
  const startRefreshTimer = useCallback(() => {
    // Nettoyer l'ancien timer
    if (refreshTimerRef.current) {
      clearInterval(refreshTimerRef.current);
    }

    // Créer un nouveau timer
    refreshTimerRef.current = setInterval(async () => {
      if (user && isUserActive()) {
        await refreshSession();
      }
    }, TOKEN_REFRESH_INTERVAL_MS);
  }, [user, isUserActive, refreshSession]);

  // Arrêter le timer de refresh
  const stopRefreshTimer = useCallback(() => {
    if (refreshTimerRef.current) {
      clearInterval(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
  }, []);

  // Tracking des événements utilisateur pour détecter l'activité
  useEffect(() => {
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    
    const handleActivity = () => {
      updateLastActivity();
    };

    // Ajouter les listeners
    events.forEach(event => {
      window.addEventListener(event, handleActivity, { passive: true });
    });

    // Cleanup
    return () => {
      events.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
    };
  }, [updateLastActivity]);

  // Gérer le timer de refresh basé sur l'état d'authentification
  useEffect(() => {
    if (user) {
      startRefreshTimer();
    } else {
      stopRefreshTimer();
    }

    return () => {
      stopRefreshTimer();
    };
  }, [user, startRefreshTimer, stopRefreshTimer]);

  // Refresh quand l'onglet redevient visible après une période d'inactivité
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible' && user) {
        // Si l'onglet redevient visible, vérifier la session
        const timeSinceLastActivity = Date.now() - lastActivityRef.current;
        
        // Si plus de 5 minutes d'inactivité, rafraîchir
        if (timeSinceLastActivity > 60 * 1000) {
          console.log('[Auth] Onglet redevenu visible, vérification de la session');
          await refreshSession();
        }
        
        updateLastActivity();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user, refreshSession, updateLastActivity]);

  return { refreshSession, updateLastActivity, stopRefreshTimer };
}
