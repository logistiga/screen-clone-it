import { useEffect } from 'react';
import { toast } from 'sonner';
import { SESSION_INVALIDATED_EVENT } from '@/services/api/session-revocation';

export function useSessionRevocation(isAuthenticated: boolean, clearUser: () => void) {
  useEffect(() => {
    let handled = false;
    const invalidate = (event: Event) => {
      if (!isAuthenticated || handled) return;
      handled = true;
      clearUser();
      const detail: unknown = (event as CustomEvent<unknown>).detail;
      toast.error(typeof detail === 'string' ? detail : 'Veuillez vous reconnecter.');
    };
    window.addEventListener(SESSION_INVALIDATED_EVENT, invalidate);
    return () => window.removeEventListener(SESSION_INVALIDATED_EVENT, invalidate);
  }, [isAuthenticated, clearUser]);
}