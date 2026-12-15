import type { AuthUserPayload } from '@/services/api/auth.api';

type NamedEntity = { name: string };

export function useAuthPermissions(user: AuthUserPayload | null) {
  const normalizeNames = (items?: NamedEntity[] | string[]): string[] => {
    if (!items) return [];
    return items
      .map((item) => (typeof item === 'string' ? item : item?.name))
      .filter((v): v is string => typeof v === 'string' && v.length > 0);
  };

  const hasRole = (role: string): boolean => {
    if (!user) return false;
    // Normalize role for comparison (lowercase, trim)
    const normalizedRole = role.toLowerCase().trim();
    const userRole = user.role?.toLowerCase().trim();
    if (userRole === normalizedRole) return true;
    const roles = normalizeNames(user.roles).map(r => r.toLowerCase().trim());
    return roles.includes(normalizedRole);
  };

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    
    // DEBUG (dev only): Log user data pour diagnostic sans polluer la prod
    if (import.meta.env.DEV) {
      console.log('[Auth] hasPermission check:', {
        permission,
        userRole: user.role,
        userRoles: user.roles,
        userPermissions: user.permissions,
      });
    }
    
    // Super-users: accès total (le backend applique aussi ses propres règles)
    const userRole = user.role?.toLowerCase().trim();
    if (userRole === 'admin' || userRole === 'administrateur' || userRole === 'directeur') {
      if (import.meta.env.DEV) {
        console.log('[Auth] Bypass admin/directeur détecté via user.role');
      }
      return true;
    }
    // Compat: certains backends peuvent ne pas remplir le champ `role` mais remplir `roles`.
    if (hasRole('administrateur') || hasRole('directeur')) {
      if (import.meta.env.DEV) {
        console.log('[Auth] Bypass admin/directeur détecté via hasRole()');
      }
      return true;
    }
    
    const perms = normalizeNames(user.permissions);
    const hasIt = perms.includes(permission);
    if (import.meta.env.DEV) {
      console.log('[Auth] Permissions normalisées:', perms, '→ has', permission, '=', hasIt);
    }
    return hasIt;
  };

  return { hasRole, hasPermission };
}
