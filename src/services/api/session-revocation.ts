export const SESSION_INVALIDATED_EVENT = 'logistiga:session-invalidated';

export function sessionInvalidationMessage(status: number | undefined, url: string | undefined, data: unknown): string | null {
  if (status !== 401 || url?.includes('/auth/login')) return null;
  const error = typeof data === 'object' && data !== null && 'error' in data ? data.error : null;
  if (error === 'session_replaced') {
    return 'Votre session a été fermée car ce compte s’est connecté sur un autre poste. Veuillez vous reconnecter.';
  }
  return 'Votre session n’est plus active. Veuillez vous reconnecter.';
}