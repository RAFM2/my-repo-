import React, { useEffect, useState } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { Text, Button, List, TextInput, Portal, Dialog, ActivityIndicator } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { getEvents, createEvent, deleteEvent } from '../../services/api';

function AdminEventsContent() {
  const router = useRouter();
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPaid, setIsPaid] = useState(false);
  const [price, setPrice] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    load();
  }, [user]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getEvents();
      setEvents(res?.events || []);
    } catch (e) {
      console.warn('getEvents', e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!token) return;
    try {
      await createEvent(token, { 
        title, 
        description,
        isPaid,
        price: isPaid ? parseFloat(price) || 0 : undefined
      });
      setOpen(false);
      setTitle('');
      setDescription('');
      setIsPaid(false);
      setPrice('');
      await load();
    } catch (e) {
      console.warn('createEvent', e);
    }
  };

  const handleDelete = async (id: number) => {
    if (!token) return;
    try {
      await deleteEvent(token, id);
      await load();
    } catch (e) {
      console.warn('deleteEvent', e);
    }
  };

  if (!user) return <Text>Precisa iniciar sessão</Text>;
  if (user.role !== 'admin') return <Text>Acesso negado</Text>;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header com botão voltar */}
      <View style={styles.header}>
        <Button 
          icon="arrow-left" 
          onPress={() => router.back()}
          style={styles.backButton}
        >
          Voltar
        </Button>
        <Text variant="headlineMedium">Gestão de Eventos</Text>
        <Button mode="contained" onPress={() => setOpen(true)}>
          + Novo
        </Button>
      </View>

      {/* Estatística */}
      <View style={styles.statsBar}>
        <Text variant="bodyMedium">Total: <Text style={styles.bold}>{events.length}</Text> eventos</Text>
      </View>

      {/* Lista de eventos */}
      {loading ? (
        <ActivityIndicator style={{ marginTop: 16 }} />
      ) : events.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text variant="bodyLarge">Nenhum evento criado</Text>
          <Button mode="contained" onPress={() => setOpen(true)} style={{ marginTop: 16 }}>
            Criar Primeiro Evento
          </Button>
        </View>
      ) : (
        <List.Section>
          {events.map((ev) => (
            <List.Item
              key={ev.id}
              title={ev.title || 'Sem título'}
              description={ev.description}
              left={(props) => <List.Icon {...props} icon="calendar" />}
              right={() => (
                <View style={styles.actionsContainer}>
                  <Button 
                    compact 
                    mode="outlined"
                    onPress={() => handleDelete(ev.id)}
                    icon="trash-2"
                  >
                    Apagar
                  </Button>
                </View>
              )}
            />
          ))}
        </List.Section>
      )}

      {/* Dialog para criar evento */}
      <Portal>
        <Dialog visible={open} onDismiss={() => setOpen(false)}>
          <Dialog.Title>Novo Evento</Dialog.Title>
          <Dialog.Content>
            <TextInput 
              label="Título" 
              value={title} 
              onChangeText={setTitle}
              mode="outlined"
            />
            <TextInput 
              label="Descrição" 
              value={description} 
              onChangeText={setDescription} 
              multiline 
              numberOfLines={4}
              mode="outlined"
              style={{ marginTop: 12 }} 
            />
            
            <View style={{ marginTop: 12 }}>
              <Button 
                mode={isPaid ? "contained" : "outlined"} 
                onPress={() => setIsPaid(!isPaid)}
                style={{ marginBottom: 8 }}
                icon={isPaid ? "check" : "money"}
              >
                {isPaid ? "✓ Evento Pago" : "Evento Gratuito"}
              </Button>
            </View>

            {isPaid && (
              <TextInput 
                label="Preço (€)" 
                value={price} 
                onChangeText={setPrice} 
                keyboardType="decimal-pad"
                mode="outlined"
                style={{ marginTop: 12 }}
              />
            )}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => {
              setOpen(false);
              setTitle('');
              setDescription('');
              setIsPaid(false);
              setPrice('');
            }}>Cancelar</Button>
            <Button mode="contained" onPress={handleCreate}>
              Criar
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

export default function AdminEvents() {
  try {
    return <AdminEventsContent />;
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
  backButton: {
    flex: 1,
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
  actionsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
});
