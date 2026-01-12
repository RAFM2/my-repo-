/**
 * Componente para proteger rotas com base em roles
 * Garante que apenas utilizadores autorizados acedem a páginas específicas
 */

import React, { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { UserRole, canAccessRoute } from '@/types/roles';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole | UserRole[];
  fallbackRoute?: string;
}

export function ProtectedRoute({ 
  children, 
  requiredRole, 
  fallbackRoute = '/auth/login' 
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const segments = useSegments();
  const currentPath = '/' + segments.join('/');

  useEffect(() => {
    if (isLoading) return;

    const userRole = user?.role || UserRole.GUEST;

    // Verificar se precisa de autenticação
    if (!user && requiredRole) {
      console.warn('🚫 Acesso negado: Utilizador não autenticado');
      router.replace(fallbackRoute as any);
      return;
    }

    // Verificar role específico
    if (requiredRole) {
      const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
      
      if (!allowedRoles.includes(userRole)) {
        console.warn(`🚫 Acesso negado: Role ${userRole} não tem permissão para ${currentPath}`);
        
        // Redirecionar para página apropriada baseada no role
        if (userRole === UserRole.GUEST) {
          router.replace('/auth/login' as any);
        } else if (userRole === UserRole.USER) {
          router.replace('/eventos/listaeventos' as any);
        } else {
          router.replace('/' as any);
        }
        return;
      }
    }

    // Verificar se pode aceder à rota atual
    if (!canAccessRoute(userRole, currentPath)) {
      console.warn(`🚫 Rota não autorizada: ${currentPath} para role ${userRole}`);
      
      if (userRole === UserRole.GUEST) {
        router.replace('/auth/login' as any);
      } else if (userRole === UserRole.ADMIN) {
        router.replace('/admin' as any);
      } else {
        router.replace('/eventos/listaeventos' as any);
      }
    }
  }, [user, isLoading, requiredRole, currentPath]);

  // Mostrar loading enquanto verifica
  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.text}>A verificar permissões...</Text>
      </View>
    );
  }

  // Renderizar conteúdo se autorizado
  return <>{children}</>;
}

// Hook para verificar permissões
export function useRequireAuth(requiredRole?: UserRole | UserRole[]) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      router.replace('/auth/login' as any);
      return;
    }

    if (requiredRole) {
      const userRole = user.role || UserRole.GUEST;
      const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
      
      if (!allowedRoles.includes(userRole)) {
        router.replace('/eventos/listaeventos' as any);
      }
    }
  }, [user, isLoading, requiredRole]);

  return { user, isLoading };
}

// Hook para verificar se tem permissão específica
export function usePermission() {
  const { user } = useAuth();
  const userRole = user?.role || UserRole.GUEST;

  return {
    isAdmin: userRole === UserRole.ADMIN,
    isUser: userRole === UserRole.USER,
    isGuest: userRole === UserRole.GUEST,
    role: userRole,
    hasRole: (role: UserRole | UserRole[]) => {
      const roles = Array.isArray(role) ? role : [role];
      return roles.includes(userRole);
    }
  };
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  text: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
});
