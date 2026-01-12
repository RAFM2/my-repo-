/**
 * Admin Index
 * Redireciona para o Dashboard
 */

import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types/roles';

export default function AdminIndex() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    // Verificar se é admin
    if (!user || user.role !== UserRole.ADMIN) {
      router.replace('/auth/login' as any);
      return;
    }

    // Redirecionar para dashboard
    router.replace('/admin/dashboard' as any);
  }, [user, isLoading]);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#007AFF" />
    </View>
  );
}
        <Text variant="bodyMedium" style={styles.subtitle}>Bem-vindo, {user.username}!</Text>
      </View>

      {/* Cards de estatísticas */}
      <View style={styles.statsContainer}>

