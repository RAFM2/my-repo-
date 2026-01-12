import React, { useEffect, useState } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { Text, List, Button, ActivityIndicator } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { getUsers, deleteUser } from '../../services/api';

function AdminUsersContent() {
  const router = useRouter();
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    load();
  }, [user]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getUsers(token);
      setUsers(res?.users || []);
    } catch (e) {
      console.warn('getUsers', e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!token) return;
    try {
      await deleteUser(token, id);
      await load();
    } catch (e) {
      console.warn('deleteUser', e);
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
        <Text variant="headlineMedium">Gestão de Utilizadores</Text>
      </View>

      {/* Estatística */}
      <View style={styles.statsBar}>
        <Text variant="bodyMedium">Total: <Text style={styles.bold}>{users.length}</Text> utilizadores</Text>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 16 }} />
      ) : users.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text variant="bodyLarge">Nenhum utilizador registado</Text>
        </View>
      ) : (
        <List.Section>
          {users.map((u) => (
            <List.Item
              key={u.id}
              title={u.username}
              description={`${u.role} ${u.email ? `• ${u.email}` : ''}`}
              left={(props) => <List.Icon {...props} icon="account" />}
              right={() => (
                <Button 
                  compact 
                  mode="outlined"
                  onPress={() => handleDelete(u.id)}
                  icon="trash-2"
                >
                  Apagar
                </Button>
              )}
            />
          ))}
        </List.Section>
      )}
    </ScrollView>
  );
}

export default function AdminUsers() {
  try {
    return <AdminUsersContent />;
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
