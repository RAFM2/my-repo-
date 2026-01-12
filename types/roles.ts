/**
 * Sistema de Roles e Permissões
 * Define os tipos de utilizadores e suas permissões
 */

export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
  GUEST = 'GUEST'
}

export interface Permission {
  resource: string;
  actions: ('create' | 'read' | 'update' | 'delete')[];
}

// Definição de permissões por role
export const RolePermissions: Record<UserRole, Permission[]> = {
  [UserRole.ADMIN]: [
    { resource: 'users', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'events', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'payments', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'reservations', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'analytics', actions: ['read'] },
    { resource: 'logs', actions: ['read'] }
  ],
  [UserRole.USER]: [
    { resource: 'own-profile', actions: ['read', 'update'] },
    { resource: 'events', actions: ['read'] },
    { resource: 'reservations', actions: ['create', 'read'] },
    { resource: 'payments', actions: ['create', 'read'] },
    { resource: 'contacts', actions: ['create', 'read', 'update'] }
  ],
  [UserRole.GUEST]: [
    { resource: 'events', actions: ['read'] },
    { resource: 'public-info', actions: ['read'] }
  ]
};

// Rotas permitidas por role
export const RoleRoutes: Record<UserRole, string[]> = {
  [UserRole.ADMIN]: [
    '/admin',
    '/admin/users',
    '/admin/events',
    '/admin/payments',
    '/admin/reservations',
    '/admin/analytics',
    '/eventos',
    '/perfil',
    '/financeiro',
    '/contactos'
  ],
  [UserRole.USER]: [
    '/eventos',
    '/perfil',
    '/financeiro',
    '/contactos'
  ],
  [UserRole.GUEST]: [
    '/auth/login',
    '/auth/registar',
    '/auth/esqueci-senha',
    '/eventos/listaeventos',
    '/paginas/sobre'
  ]
};

// Helper functions
export const hasPermission = (
  role: UserRole,
  resource: string,
  action: 'create' | 'read' | 'update' | 'delete'
): boolean => {
  const permissions = RolePermissions[role];
  const resourcePermission = permissions.find(p => p.resource === resource);
  return resourcePermission?.actions.includes(action) ?? false;
};

export const canAccessRoute = (role: UserRole, route: string): boolean => {
  const allowedRoutes = RoleRoutes[role];
  return allowedRoutes.some(allowedRoute => 
    route.startsWith(allowedRoute) || route === allowedRoute
  );
};

export const isAdmin = (role: UserRole): boolean => role === UserRole.ADMIN;
export const isUser = (role: UserRole): boolean => role === UserRole.USER;
export const isGuest = (role: UserRole): boolean => role === UserRole.GUEST;
