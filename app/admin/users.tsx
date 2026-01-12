/**
 * Admin - User Management
 * Gerenciar utilizadores: listar, editar, apagar
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  Alert,
  FlatList,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { listAdminUsers, deleteAdminUser, AdminUser } from '@/services/admin';
import { Ionicons } from '@expo/vector-icons';

export default function AdminUserManagement() {
  const router = useRouter();
  const { token, isLoading: authLoading } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<'ALL' | 'ADMIN' | 'USER' | 'GUEST'>('ALL');
  const [error, setError] = useState<string | null>(null);

  const loadUsers = async () => {
    if (!token) return;
    try {
      setError(null);
      const data = await listAdminUsers(token, {
        role: filterRole === 'ALL' ? undefined : filterRole,
        search: search || undefined,
      });
      setUsers(data.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar utilizadores');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadUsers();
    setRefreshing(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 300);
    return () => clearTimeout(timer);
  }, [token, search, filterRole]);

  const handleDeleteUser = (user: AdminUser) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Tens certeza que queres apagar ${user.username}? Esta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Apagar',
          onPress: async () => {
            try {
              if (!token) return;
              await deleteAdminUser(token, user.id);
              Alert.alert('Sucesso', 'Utilizador apagado com sucesso');
              await loadUsers();
            } catch (err) {
              Alert.alert('Erro', err instanceof Error ? err.message : 'Erro ao apagar utilizador');
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  if (authLoading || loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Gerir Utilizadores</Text>
        <Text style={styles.subtitle}>{users.length} utilizador(es)</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Procurar utilizador..."
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle-outline" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filter Buttons */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
        {['ALL', 'ADMIN', 'USER', 'GUEST'].map((role) => (
          <TouchableOpacity
            key={role}
            style={[
              styles.filterButton,
              filterRole === role && styles.filterButtonActive,
            ]}
            onPress={() => setFilterRole(role as any)}
          >
            <Text
              style={[
                styles.filterButtonText,
                filterRole === role && styles.filterButtonTextActive,
              ]}
            >
              {role === 'ALL' ? 'Todos' : role}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Error Message */}
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Users List */}
      <FlatList
        data={users}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => (
          <UserRow
            user={item}
            onPress={() => router.push(`/admin/users/${item.id}` as any)}
            onDelete={() => handleDeleteUser(item)}
          />
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={48} color="#999" />
            <Text style={styles.emptyText}>Nenhum utilizador encontrado</Text>
          </View>
        }
      />
    </View>
  );
}

// Componente da linha de utilizador
interface UserRowProps {
  user: AdminUser;
  onPress: () => void;
  onDelete: () => void;
}

function UserRow({ user, onPress, onDelete }: UserRowProps) {
  const roleColor =
    user.role === 'ADMIN' ? '#FF3B30' : user.role === 'USER' ? '#007AFF' : '#999';

  return (
    <View style={styles.userCard}>
      <TouchableOpacity style={styles.userContent} onPress={onPress}>
        <View style={[styles.userAvatar, { borderColor: roleColor }]}>
          <Text style={styles.avatarText}>{user.username.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{user.username}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
          <Text style={styles.userDate}>
            {new Date(user.created_at).toLocaleDateString('pt-PT')}
          </Text>
        </View>
        <View style={[styles.roleBadge, { borderColor: roleColor }]}>
          <Text style={[styles.roleBadgeText, { color: roleColor }]}>{user.role}</Text>
        </View>
      </TouchableOpacity>

      {/* Actions */}
      <View style={styles.userActions}>
        <TouchableOpacity style={styles.actionIcon} onPress={onPress}>
          <Ionicons name="pencil-outline" size={20} color="#007AFF" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionIcon} onPress={onDelete}>
          <Ionicons name="trash-outline" size={20} color="#FF3B30" />
        </TouchableOpacity>
      </View>
    </View>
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
  header: {
    backgroundColor: '#007AFF',
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  filterScroll: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  errorBox: {
    backgroundColor: '#FFE5E5',
    marginHorizontal: 16,
    marginVertical: 12,
    padding: 12,
    borderRadius: 8,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 12,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 20,
  },
  userCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  userContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E5F0FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  avatarText: {
    color: '#007AFF',
    fontWeight: 'bold',
    fontSize: 18,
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
  userDate: {
    fontSize: 10,
    color: '#ccc',
    marginTop: 2,
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  userActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 12,
    gap: 12,
  },
  actionIcon: {
    padding: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 14,
    color: '#999',
  },
});
