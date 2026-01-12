/**
 * Admin Dashboard
 * Visão geral do sistema com estatísticas principais
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { getAdminDashboard } from '@/services/admin';
import { Ionicons } from '@expo/vector-icons';

interface DashboardStats {
  users: number;
  events: number;
  reservations: number;
  payments: number;
  recentUsers: any[];
  recentLogins: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const { user, token, isLoading } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async () => {
    if (!token) return;
    try {
      setError(null);
      const data = await getAdminDashboard(token);
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dashboard');
      console.error('❌ Erro no dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
  };

  useEffect(() => {
    loadDashboard();
  }, [token]);

  if (isLoading || loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>A carregar dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Dashboard Admin</Text>
        <Text style={styles.subtitle}>Bem-vindo, {user?.username}!</Text>
      </View>

      {/* Error Message */}
      {error && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle-outline" size={24} color="#FF3B30" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Stats Grid */}
      {stats && (
        <>
          {/* Row 1 */}
          <View style={styles.statsRow}>
            <StatCard
              icon="people-outline"
              label="Utilizadores"
              value={stats.users}
              color="#007AFF"
              onPress={() => router.push('/admin/users' as any)}
            />
            <StatCard
              icon="calendar-outline"
              label="Eventos"
              value={stats.events}
              color="#34C759"
              onPress={() => router.push('/admin/events' as any)}
            />
          </View>

          {/* Row 2 */}
          <View style={styles.statsRow}>
            <StatCard
              icon="checkmark-circle-outline"
              label="Reservas"
              value={stats.reservations}
              color="#FF9500"
              onPress={() => router.push('/admin/reservations' as any)}
            />
            <StatCard
              icon="card-outline"
              label="Pagamentos"
              value={`€${stats.payments.toFixed(2)}`}
              color="#5AC8FA"
              onPress={() => router.push('/admin/payments' as any)}
            />
          </View>

          {/* Quick Stats */}
          <View style={styles.quickStatsBox}>
            <View style={styles.quickStatItem}>
              <Ionicons name="log-in-outline" size={20} color="#007AFF" />
              <View style={styles.quickStatContent}>
                <Text style={styles.quickStatLabel}>Logins (7 dias)</Text>
                <Text style={styles.quickStatValue}>{stats.recentLogins}</Text>
              </View>
            </View>
          </View>

          {/* Recent Users Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Utilizadores Recentes</Text>
              <TouchableOpacity onPress={() => router.push('/admin/users' as any)}>
                <Text style={styles.seeAllLink}>Ver Todos</Text>
              </TouchableOpacity>
            </View>

            {stats.recentUsers.length > 0 ? (
              stats.recentUsers.map((u) => (
                <TouchableOpacity
                  key={u.id}
                  style={styles.userItem}
                  onPress={() => router.push(`/admin/users/${u.id}` as any)}
                >
                  <View style={styles.userAvatar}>
                    <Text style={styles.avatarText}>{u.username.charAt(0).toUpperCase()}</Text>
                  </View>
                  <View style={styles.userInfo}>
                    <Text style={styles.userName}>{u.username}</Text>
                    <Text style={styles.userEmail}>{u.email}</Text>
                  </View>
                  <View style={styles.userRole}>
                    <Text style={[styles.roleText, { color: u.role === 'ADMIN' ? '#FF3B30' : '#007AFF' }]}>
                      {u.role}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <Text style={styles.emptyText}>Nenhum utilizador recente</Text>
            )}
          </View>

          {/* Quick Actions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ações Rápidas</Text>
            <QuickActionButton
              icon="person-add-outline"
              label="Novo Utilizador"
              onPress={() => router.push('/admin/users' as any)}
            />
            <QuickActionButton
              icon="lock-open-outline"
              label="Ver Logs de Segurança"
              onPress={() => router.push('/admin/logs' as any)}
            />
            <QuickActionButton
              icon="settings-outline"
              label="Configurações"
              onPress={() => router.push('/admin/settings' as any)}
            />
          </View>
        </>
      )}

      <View style={styles.spacer} />
    </ScrollView>
  );
}

// Componente de Card de Estatística
interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string | number;
  color: string;
  onPress: () => void;
}

function StatCard({ icon, label, value, color, onPress }: StatCardProps) {
  return (
    <TouchableOpacity style={[styles.statCard, { borderLeftColor: color }]} onPress={onPress}>
      <View style={[styles.statIcon, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon} size={28} color={color} />
      </View>
      <View style={styles.statContent}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={[styles.statValue, { color }]}>{value}</Text>
      </View>
    </TouchableOpacity>
  );
}

// Componente de Botão de Ação Rápida
interface QuickActionButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}

function QuickActionButton({ icon, label, onPress }: QuickActionButtonProps) {
  return (
    <TouchableOpacity style={styles.actionButton} onPress={onPress}>
      <Ionicons name={icon} size={24} color="#007AFF" />
      <Text style={styles.actionLabel}>{label}</Text>
      <Ionicons name="chevron-forward-outline" size={20} color="#999" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#007AFF',
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  errorBox: {
    flexDirection: 'row',
    backgroundColor: '#FFE5E5',
    margin: 16,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    gap: 12,
  },
  errorText: {
    color: '#FF3B30',
    flex: 1,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 16,
    marginTop: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIcon: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statContent: {
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  quickStatsBox: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  quickStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickStatContent: {
    marginLeft: 12,
    flex: 1,
  },
  quickStatLabel: {
    fontSize: 12,
    color: '#999',
  },
  quickStatValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 2,
  },
  section: {
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  seeAllLink: {
    color: '#007AFF',
    fontSize: 12,
    fontWeight: '600',
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  userEmail: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  userRole: {
    backgroundColor: '#E5F0FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  roleText: {
    fontSize: 10,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    paddingVertical: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 8,
    marginBottom: 8,
    gap: 12,
  },
  actionLabel: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  spacer: {
    height: 40,
  },
});
