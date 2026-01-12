import React, { useState, useCallback, useEffect } from 'react';
import { View, ScrollView, StyleSheet, FlatList, TextInput, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ThemedText } from '../../components/ThemedText';
import { ThemedView } from '../../components/ThemedView';
import { adminService } from '../../services/admin';
import { ToastManager } from '../../components/Toast';

interface Event {
  id: number;
  titulo: string;
  descricao: string;
  data_evento: string;
  local: string;
  criado_por: number;
  data_criacao: string;
  reservas_count?: number;
}

export default function EventsAdminPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      const data = await adminService.getAdminEvents();
      setEvents(data || []);
    } catch (error: any) {
      ToastManager.getInstance().error('Erro ao carregar eventos: ' + error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadEvents();
    setRefreshing(false);
  }, [loadEvents]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const filteredEvents = events.filter(event =>
    event.titulo.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.descricao.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDeleteEvent = (eventId: number, titulo: string) => {
    Alert.alert(
      'Eliminar Evento',
      `Tem a certeza que deseja eliminar "${titulo}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              // API call would go here
              setEvents(prev => prev.filter(e => e.id !== eventId));
              ToastManager.getInstance().success('Evento eliminado com sucesso');
            } catch (error: any) {
              ToastManager.getInstance().error('Erro ao eliminar evento');
            }
          },
        },
      ]
    );
  };

  const EventRow = ({ event }: { event: Event }) => (
    <View style={styles.eventRow}>
      <View style={styles.eventContent}>
        <ThemedText style={styles.eventTitle}>{event.titulo}</ThemedText>
        <ThemedText style={styles.eventDate}>{event.data_evento}</ThemedText>
        <ThemedText style={styles.eventLocation}>{event.local}</ThemedText>
        <View style={styles.eventFooter}>
          <Ionicons name="people-outline" size={14} color="#666" />
          <ThemedText style={styles.eventCount}>
            {event.reservas_count || 0} reservas
          </ThemedText>
        </View>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteEvent(event.id, event.titulo)}
      >
        <Ionicons name="trash-outline" size={20} color="#FF3B30" />
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Ionicons name="hourglass-outline" size={48} color="#999" />
          <ThemedText style={styles.loadingText}>Carregando eventos...</ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <View>
          <ThemedText style={styles.headerTitle}>Gestão de Eventos</ThemedText>
          <ThemedText style={styles.headerSubtitle}>{events.length} eventos registados</ThemedText>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => ToastManager.getInstance().info('Criar novo evento')}
        >
          <Ionicons name="add-circle-outline" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color="#999" />
        <TextInput
          style={styles.searchInput}
          placeholder="Procurar eventos..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color="#999" />
          </TouchableOpacity>
        ) : null}
      </View>

      <FlatList
        data={filteredEvents}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => <EventRow event={item} />}
        scrollEnabled={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={48} color="#999" />
            <ThemedText style={styles.emptyText}>Nenhum evento encontrado</ThemedText>
          </View>
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  addButton: {
    padding: 8,
  },
  searchContainer: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    color: '#333',
  },
  eventRow: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventContent: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  eventDate: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  eventLocation: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  eventFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  eventCount: {
    fontSize: 11,
    color: '#999',
  },
  deleteButton: {
    padding: 8,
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
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 12,
    color: '#999',
  },
});
