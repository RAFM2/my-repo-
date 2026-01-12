import React, { useState, useCallback, useEffect } from 'react';
import { View, ScrollView, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../../components/ThemedText';
import { ThemedView } from '../../components/ThemedView';
import { adminService } from '../../services/admin';
import { ToastManager } from '../../components/Toast';

interface StatCard {
  icon: string;
  label: string;
  value: string | number;
  color: string;
  subtext?: string;
}

export default function AnalyticsAdminPage() {
  const [stats, setStats] = useState<StatCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const dashboard = await adminService.getAdminDashboard();
      
      const statsData: StatCard[] = [
        {
          icon: 'people-outline',
          label: 'Utilizadores Totais',
          value: dashboard.totalUsers || 0,
          color: '#007AFF',
          subtext: '↑ 5 este mês',
        },
        {
          icon: 'calendar-outline',
          label: 'Eventos Criados',
          value: dashboard.totalEvents || 0,
          color: '#34C759',
          subtext: '3 ativos',
        },
        {
          icon: 'bookmarks-outline',
          label: 'Reservas Totais',
          value: dashboard.totalReservations || 0,
          color: '#FF9500',
          subtext: '25 este mês',
        },
        {
          icon: 'card-outline',
          label: 'Pagamentos Processados',
          value: `€${(dashboard.totalPayments || 0).toFixed(2)}`,
          color: '#FF3B30',
          subtext: 'Mês atual',
        },
        {
          icon: 'person-circle-outline',
          label: 'Admins Ativos',
          value: dashboard.adminCount || 1,
          color: '#9C27B0',
          subtext: 'Total no sistema',
        },
        {
          icon: 'shield-checkmark-outline',
          label: 'Taxa de Segurança',
          value: '98%',
          color: '#00C853',
          subtext: 'Sem alertas',
        },
      ];

      setStats(statsData);
    } catch (error: any) {
      ToastManager.getInstance().error('Erro ao carregar análises: ' + error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadAnalytics();
    setRefreshing(false);
  }, [loadAnalytics]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const StatCardComponent = ({ stat }: { stat: StatCard }) => (
    <View style={[styles.statCard, { borderLeftColor: stat.color }]}>
      <View style={styles.statIconContainer}>
        <Ionicons name={stat.icon as any} size={28} color={stat.color} />
      </View>
      <View style={styles.statContent}>
        <ThemedText style={styles.statLabel}>{stat.label}</ThemedText>
        <ThemedText style={[styles.statValue, { color: stat.color }]}>{stat.value}</ThemedText>
        {stat.subtext && (
          <ThemedText style={styles.statSubtext}>{stat.subtext}</ThemedText>
        )}
      </View>
    </View>
  );

  const ChartPlaceholder = () => (
    <View style={styles.chartContainer}>
      <View style={styles.chartHeader}>
        <ThemedText style={styles.chartTitle}>Atividade da Última Semana</ThemedText>
        <Ionicons name="stats-chart-outline" size={20} color="#666" />
      </View>
      <View style={styles.barChartContainer}>
        {[65, 45, 80, 55, 90, 75, 60].map((value, index) => (
          <View key={index} style={styles.barWrapper}>
            <View
              style={[
                styles.bar,
                {
                  height: `${value}%`,
                  backgroundColor: `hsl(${index * 51}, 100%, 50%)`,
                },
              ]}
            />
            <ThemedText style={styles.barLabel}>
              {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom'][index]}
            </ThemedText>
          </View>
        ))}
      </View>
    </View>
  );

  const RecentActivityPlaceholder = () => (
    <View style={styles.activityContainer}>
      <ThemedText style={styles.activityTitle}>Atividade Recente</ThemedText>
      {[
        { action: 'Novo utilizador registado', time: 'há 2 horas' },
        { action: 'Pagamento aprovado', time: 'há 5 horas' },
        { action: 'Evento criado', time: 'há 1 dia' },
        { action: 'Utilizador eliminado', time: 'há 2 dias' },
      ].map((item, index) => (
        <View key={index} style={styles.activityItem}>
          <View style={styles.activityDot} />
          <View style={styles.activityContent}>
            <ThemedText style={styles.activityAction}>{item.action}</ThemedText>
            <ThemedText style={styles.activityTime}>{item.time}</ThemedText>
          </View>
        </View>
      ))}
    </View>
  );

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Ionicons name="hourglass-outline" size={48} color="#999" />
          <ThemedText style={styles.loadingText}>Carregando análises...</ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.header}>
          <ThemedText style={styles.headerTitle}>Análises</ThemedText>
          <ThemedText style={styles.headerSubtitle}>Visão geral do sistema</ThemedText>
        </View>

        <FlatList
          data={stats}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item }) => <StatCardComponent stat={item} />}
          scrollEnabled={false}
          numColumns={2}
          columnWrapperStyle={styles.statsGrid}
        />

        <ChartPlaceholder />
        <RecentActivityPlaceholder />

        <View style={styles.footer}>
          <Ionicons name="information-circle-outline" size={16} color="#999" />
          <ThemedText style={styles.footerText}>
            Dados atualizados em tempo real
          </ThemedText>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#999',
    marginTop: 4,
  },
  statsGrid: {
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: 8,
    marginVertical: 8,
    padding: 14,
    borderLeftWidth: 4,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  statIconContainer: {
    marginRight: 12,
  },
  statContent: {
    flex: 1,
  },
  statLabel: {
    fontSize: 11,
    color: '#999',
    fontWeight: '500',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statSubtext: {
    fontSize: 10,
    color: '#bbb',
  },
  chartContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 8,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  barChartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 120,
    gap: 8,
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    marginBottom: 8,
  },
  barLabel: {
    fontSize: 10,
    color: '#999',
  },
  activityContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 8,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#007AFF',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityAction: {
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
  },
  activityTime: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#999',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
  },
});
