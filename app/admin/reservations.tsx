import React, { useEffect, useState } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { Text, List, Button, ActivityIndicator } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { getReservations, deleteReservation } from '../../services/api';

function AdminReservationsContent() {
  const router = useRouter();
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [reservations, setReservations] = useState<any[]>([]);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    load();
  }, [user]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getReservations(token);
      setReservations(res?.reservations || []);
    } catch (e) {
      console.warn('getReservations', e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!token) return;
    try {
      await deleteReservation(token, id);
      await load();
    } catch (e) {
      console.warn('deleteReservation', e);
    }
  };

  if (!user) return <Text>Precisa iniciar sessão</Text>;
  if (user.role !== 'admin') return <Text>Acesso negado</Text>;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Button 
          icon="arrow-left" 
          onPress={() => router.back()}
        >
          Voltar
        </Button>
        <Text variant="headlineMedium">Gestão de Reservas</Text>
      </View>

      {/* Estatística */}
      <View style={styles.statsBar}>
        <Text variant="bodyMedium">Total: <Text style={styles.bold}>{reservations.length}</Text> reservas</Text>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 16 }} />
      ) : reservations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text variant="bodyLarge">Nenhuma reserva feita</Text>
        </View>
      ) : (
        <List.Section>
          {reservations.map((r) => (
            <List.Item
              key={r.id}
              title={`Reserva #${r.id}`}
              description={`Evento ${r.event_id} • Utilizador ${r.user_id}`}
              left={(props) => <List.Icon {...props} icon="bookmark" />}
              right={() => (
                <Button 
                  compact 
                  mode="outlined"
                  onPress={() => handleDelete(r.id)}
                  icon="trash-2"
                >
                  Cancelar
                </Button>
              )}
            />
          ))}
        </List.Section>
      )}
    </ScrollView>
  );
}

export default function AdminReservations() {
  try {
    return <AdminReservationsContent />;
  } catch (e: any) {
    if (e?.message?.includes('useAuth')) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  statsBar: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  bold: {
    fontWeight: '700',
    color: '#004AAD',
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
});
