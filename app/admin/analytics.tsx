import React, { useEffect, useState } from 'react';
import { ScrollView, View, StyleSheet, Dimensions } from 'react-native';
import { Text, Card, ActivityIndicator } from 'react-native-paper';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { getEvents, getReservations, getUsers } from '../../services/api';

const screenWidth = Dimensions.get('window').width;

interface StatisticsData {
  totalEvents: number;
  totalReservations: number;
  totalUsers: number;
  eventsThisMonth: number;
  reservationsThisMonth: number;
  monthlyData: { month: string; events: number; reservations: number }[];
  eventCategories: { [key: string]: number };
}

function AdminAnalyticsContent() {
  const router = useRouter();
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<StatisticsData | null>(null);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    loadAnalytics();
  }, [user]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const [eventsRes, reservationsRes, usersRes] = await Promise.all([
        getEvents(),
        getReservations(token),
        getUsers(token),
      ]);

      const events = eventsRes?.events || [];
      const reservations = reservationsRes?.reservations || [];
      const users = usersRes?.users || [];

      // Calcular estatísticas
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      const eventsThisMonth = events.filter((e: any) => {
        const eventDate = new Date(e.created_at);
        return eventDate.getMonth() === currentMonth && eventDate.getFullYear() === currentYear;
      }).length;

      const reservationsThisMonth = reservations.filter((r: any) => {
        const resDate = new Date(r.created_at);
        return resDate.getMonth() === currentMonth && resDate.getFullYear() === currentYear;
      }).length;

      // Dados mensais (últimos 6 meses)
      const monthlyData = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const month = date.toLocaleDateString('pt-PT', { month: 'short' });
        
        const monthEvents = events.filter((e: any) => {
          const d = new Date(e.created_at);
          return d.getMonth() === date.getMonth() && d.getFullYear() === date.getFullYear();
        }).length;

        const monthRes = reservations.filter((r: any) => {
          const d = new Date(r.created_at);
          return d.getMonth() === date.getMonth() && d.getFullYear() === date.getFullYear();
        }).length;

        monthlyData.push({ month, events: monthEvents, reservations: monthRes });
      }

      // Categorias de eventos
      const eventCategories: { [key: string]: number } = {};
      events.forEach((e: any) => {
        const category = e.isPaid ? 'Pago' : 'Gratuito';
        eventCategories[category] = (eventCategories[category] || 0) + 1;
      });

      setStats({
        totalEvents: events.length,
        totalReservations: reservations.length,
        totalUsers: users.length,
        eventsThisMonth,
        reservationsThisMonth,
        monthlyData,
        eventCategories,
      });
    } catch (e) {
      console.warn('Analytics load error', e);
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <View style={styles.centerContainer}>
        <Text>Acesso negado</Text>
      </View>
    );
  }

  if (loading || !stats) {
    return <ActivityIndicator style={{ marginTop: 20 }} />;
  }

  // Dados para gráficos
  const lineChartData = {
    labels: stats.monthlyData.map(d => d.month),
    datasets: [
      {
        data: stats.monthlyData.map(d => d.events),
        color: (opacity = 1) => `rgba(0, 74, 173, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  const barChartData = {
    labels: stats.monthlyData.map(d => d.month),
    datasets: [
      {
        data: stats.monthlyData.map(d => d.reservations),
        color: (opacity = 1) => `rgba(40, 167, 69, ${opacity})`,
      },
    ],
  };

  const pieChartData = [
    {
      name: 'Gratuitos',
      population: stats.eventCategories['Gratuito'] || 0,
      color: '#FF9800',
      legendFontColor: '#7F8487',
      legendFontSize: 12,
    },
    {
      name: 'Pagos',
      population: stats.eventCategories['Pago'] || 0,
      color: '#004AAD',
      legendFontColor: '#7F8487',
      legendFontSize: 12,
    },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium">Análises e Relatórios</Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Visão geral do desempenho da plataforma
        </Text>
      </View>

      {/* Cards de KPI */}
      <View style={styles.kpiContainer}>
        <Card style={styles.kpiCard}>
          <Card.Content>
            <Text variant="bodySmall" style={styles.kpiLabel}>
              Total de Eventos
            </Text>
            <Text variant="displayMedium" style={styles.kpiValue}>
              {stats.totalEvents}
            </Text>
            <Text variant="bodySmall" style={styles.kpiSubtitle}>
              {stats.eventsThisMonth} este mês
            </Text>
          </Card.Content>
        </Card>

        <Card style={styles.kpiCard}>
          <Card.Content>
            <Text variant="bodySmall" style={styles.kpiLabel}>
              Reservas Totais
            </Text>
            <Text variant="displayMedium" style={styles.kpiValue}>
              {stats.totalReservations}
            </Text>
            <Text variant="bodySmall" style={styles.kpiSubtitle}>
              {stats.reservationsThisMonth} este mês
            </Text>
          </Card.Content>
        </Card>

        <Card style={styles.kpiCard}>
          <Card.Content>
            <Text variant="bodySmall" style={styles.kpiLabel}>
              Utilizadores
            </Text>
            <Text variant="displayMedium" style={styles.kpiValue}>
              {stats.totalUsers}
            </Text>
            <Text variant="bodySmall" style={styles.kpiSubtitle}>
              Registados
            </Text>
          </Card.Content>
        </Card>
      </View>

      {/* Gráfico de Linha - Eventos por mês */}
      <Card style={styles.chartCard}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.chartTitle}>
            📈 Eventos por Mês (últimos 6 meses)
          </Text>
          <LineChart
            data={lineChartData}
            width={screenWidth - 48}
            height={220}
            chartConfig={{
              backgroundColor: '#FFFFFF',
              backgroundGradientFrom: '#FFFFFF',
              backgroundGradientTo: '#FFFFFF',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              style: { borderRadius: 16 },
              propsForDots: {
                r: '6',
                strokeWidth: '2',
                stroke: '#004AAD',
              },
            }}
            bezier
          />
        </Card.Content>
      </Card>

      {/* Gráfico de Barras - Reservas por mês */}
      <Card style={styles.chartCard}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.chartTitle}>
            📊 Reservas por Mês (últimos 6 meses)
          </Text>
          <BarChart
            data={barChartData}
            width={screenWidth - 48}
            height={220}
            chartConfig={{
              backgroundColor: '#FFFFFF',
              backgroundGradientFrom: '#FFFFFF',
              backgroundGradientTo: '#FFFFFF',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              style: { borderRadius: 16 },
            }}
            yAxisLabel=""
            yAxisSuffix=""
          />
        </Card.Content>
      </Card>

      {/* Gráfico de Pizza - Tipo de eventos */}
      {pieChartData.some(d => d.population > 0) && (
        <Card style={styles.chartCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.chartTitle}>
              🥧 Distribuição de Eventos
            </Text>
            <PieChart
              data={pieChartData}
              width={screenWidth - 48}
              height={220}
              chartConfig={{
                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
            />
          </Card.Content>
        </Card>
      )}

      {/* Resumo Textual */}
      <Card style={styles.summaryCard}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.summaryTitle}>
            📋 Resumo da Atividade
          </Text>
          <View style={styles.summaryRow}>
            <Text variant="bodyMedium">Taxa de Ocupação:</Text>
            <Text variant="bodyMedium" style={styles.summaryValue}>
              {stats.totalEvents > 0
                ? Math.round((stats.totalReservations / (stats.totalEvents * 20)) * 100)
                : 0}
              %
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text variant="bodyMedium">Eventos Gratuitos:</Text>
            <Text variant="bodyMedium" style={styles.summaryValue}>
              {stats.eventCategories['Gratuito'] || 0}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text variant="bodyMedium">Eventos Pagos:</Text>
            <Text variant="bodyMedium" style={styles.summaryValue}>
              {stats.eventCategories['Pago'] || 0}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text variant="bodyMedium">Utilizadores Ativos:</Text>
            <Text variant="bodyMedium" style={styles.summaryValue}>
              {Math.round((stats.totalReservations / stats.totalUsers) * 100)}%
            </Text>
          </View>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

export default function AdminAnalytics() {
  try {
    return <AdminAnalyticsContent />;
  } catch (e: any) {
    if (e?.message?.includes('useAuth')) {
      return (
        <View style={styles.centerContainer}>
          <Text>A carregar autenticação...</Text>
        </View>
      );
    }
    throw e;
  }
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    marginBottom: 24,
  },
  subtitle: {
    color: '#666',
    marginTop: 4,
  },
  kpiContainer: {
    marginBottom: 20,
  },
  kpiCard: {
    marginBottom: 12,
    backgroundColor: '#f5f5f5',
  },
  kpiLabel: {
    color: '#666',
    marginBottom: 8,
  },
  kpiValue: {
    fontWeight: '700',
    color: '#004AAD',
  },
  kpiSubtitle: {
    color: '#999',
    marginTop: 4,
  },
  chartCard: {
    marginBottom: 20,
    paddingVertical: 12,
  },
  chartTitle: {
    marginBottom: 16,
    fontWeight: '600',
  },
  summaryCard: {
    marginBottom: 32,
  },
  summaryTitle: {
    marginBottom: 16,
    fontWeight: '600',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  summaryValue: {
    fontWeight: '700',
    color: '#004AAD',
  },
});
