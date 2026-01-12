import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, Button, List, ActivityIndicator, Card } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { getEvents, getReservations, getUsers } from '../../services/api';

function AdminIndexContent() {
  const router = useRouter();
  const { user, token, signOut } = useAuth();
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    setLoading(true);
    Promise.all([getEvents(), getReservations(token), getUsers(token)])
      .then(([evRes, resRes, usersRes]) => {
        setEvents(evRes?.events || []);
        setReservations(resRes?.reservations || []);
        setUsers(usersRes?.users || []);
      })
      .catch((e) => console.warn('admin fetch error', e))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <View style={styles.centerContainer}>
        <Text>Precisa iniciar sessão</Text>
      </View>
    );
  }

  if (user.role !== 'admin') {
    return (
      <View style={styles.centerContainer}>
        <Text>Acesso negado</Text>
      </View>
    );
  }

  if (loading) return <ActivityIndicator animating style={{ marginTop: 20 }} />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>Painel de Administração</Text>
        <Text variant="bodyMedium" style={styles.subtitle}>Bem-vindo, {user.username}!</Text>
      </View>

      {/* Cards de estatísticas */}
      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content>
            <Text variant="displaySmall" style={styles.statNumber}>{events.length}</Text>
            <Text variant="bodyMedium" style={styles.statLabel}>Eventos</Text>
          </Card.Content>
        </Card>
        <Card style={styles.statCard}>
          <Card.Content>
            <Text variant="displaySmall" style={styles.statNumber}>{reservations.length}</Text>
            <Text variant="bodyMedium" style={styles.statLabel}>Reservas</Text>
          </Card.Content>
        </Card>
        <Card style={styles.statCard}>
          <Card.Content>
            <Text variant="displaySmall" style={styles.statNumber}>{users.length}</Text>
            <Text variant="bodyMedium" style={styles.statLabel}>Utilizadores</Text>
          </Card.Content>
        </Card>
      </View>

      {/* Botões de navegação principal */}
      <Text variant="titleMedium" style={styles.sectionTitle}>Gestão</Text>
      <Button 
        mode="contained" 
        onPress={() => router.push('/admin/events')} 
        style={styles.button}
        icon="calendar"
      >
        Eventos
      </Button>

      <Button 
        mode="contained" 
        onPress={() => router.push('/admin/users')} 
        style={styles.button}
        icon="users"
      >
        Utilizadores
      </Button>

      <Button 
        mode="contained" 
        onPress={() => router.push('/admin/reservations')} 
        style={styles.button}
        icon="bookmark"
      >
        Reservas
      </Button>

      <Button 
        mode="contained" 
        onPress={() => router.push('/admin/payments')} 
        style={styles.button}
        icon="credit-card"
      >
        Pagamentos de Cotas
      </Button>

      {/* Últimos eventos */}
      {events.length > 0 && (
        <>
          <Text variant="titleMedium" style={styles.sectionTitle}>Últimos Eventos</Text>
          <List.Section style={styles.section}>
            {events.slice(0, 3).map((ev) => (
              <List.Item 
                key={ev.id} 
                title={ev.title || 'sem titulo'} 
                description={ev.description || ''} 
                left={(props) => <List.Icon {...props} icon="calendar" />}
              />
            ))}
          </List.Section>
        </>
      )}

      {/* Últimas reservas */}
      {reservations.length > 0 && (
        <>
          <Text variant="titleMedium" style={styles.sectionTitle}>Últimas Reservas</Text>
          <List.Section style={styles.section}>
            {reservations.slice(0, 3).map((r) => (
              <List.Item 
                key={r.id} 
                title={`Reserva #${r.id}`} 
                description={`Evento ${r.event_id}`}
                left={(props) => <List.Icon {...props} icon="bookmark" />}
              />
            ))}
          </List.Section>
        </>
      )}

      {/* Botão de logout */}
      <Button 
        mode="outlined" 
        onPress={() => signOut()} 
        style={styles.logoutButton}
        icon="log-out"
      >
        Terminar Sessão
      </Button>
    </ScrollView>
  );
}

export default function AdminIndex() {
  try {
    return <AdminIndexContent />;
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
  title: {
    marginBottom: 4,
  },
  subtitle: {
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  statNumber: {
    fontWeight: '700',
    color: '#004AAD',
    marginBottom: 4,
  },
  statLabel: {
    color: '#666',
    fontSize: 12,
  },
  sectionTitle: {
    marginTop: 20,
    marginBottom: 12,
    fontWeight: '600',
  },
  section: {
    marginBottom: 16,
  },
  button: {
    marginBottom: 8,
  },
  logoutButton: {
    marginTop: 24,
    marginBottom: 32,
  },
});
