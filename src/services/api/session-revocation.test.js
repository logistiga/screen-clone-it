import { describe, expect, test } from 'bun:test';
import { sessionInvalidationMessage } from './session-revocation';

describe('forced session closure', () => {
  test('a replaced cookie session explains the new connection', () => {
    expect(sessionInvalidationMessage(401, '/auth/user', { error: 'session_replaced' })).toContain('autre poste');
  });
  test('a deleted bearer token requires signing in without inventing a cause', () => {
    expect(sessionInvalidationMessage(401, '/ordres', {})).toBe('Votre session n’est plus active. Veuillez vous reconnecter.');
  });
  test('login failures and permission failures do not close another session', () => {
    expect(sessionInvalidationMessage(401, '/auth/login', {})).toBeNull();
    expect(sessionInvalidationMessage(403, '/ordres', {})).toBeNull();
    expect(sessionInvalidationMessage(200, '/auth/user', {})).toBeNull();
  });
});