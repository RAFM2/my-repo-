/**
 * Admin - Logs de Auditoria
 * Visualizar todas as ações do sistema
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { getSecurityLogs, getLogsStats, SecurityLog } from '@/services/admin';
import { Ionicons } from '@expo/vector-icons';

export default function AdminLogs() {
  const { token, isLoading: authLoading } = useAuth();
  const [logs, setLogs] = useState<SecurityLog[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [filterAction, setFilterAction] = useState<string>('ALL');
  const [days, setDays] = useState(7);

  const loadData = async () => {
    if (!token) return;
    try {
      const logsData = await getSecurityLogs(token, {
        action: filterAction === 'ALL' ? undefined : filterAction,
        days,
      });
      setLogs(logsData.logs);

      const statsData = await getLogsStats(token, days);
      setStats(statsData.stats);
    } catch (err) {
      console.error('Erro ao carregar logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  useEffect(() => {
    loadData();
  }, [token, filterAction, days]);

  const getActionIcon = (action: string): keyof typeof Ionicons.glyphMap => {
    if (action.includes('LOGIN')) return 'log-in-outline';
    if (action.includes('DELETE')) return 'trash-outline';
    if (action.includes('UPDATE')) return 'pencil-outline';
    if (action.includes('VIEW')) return 'eye-outline';
    if (action.includes('LIST')) return 'list-outline';
    return 'checkbox-marked-circle-outline';
  };

  const getActionColor = (action: string): string => {
    if (action.includes('DELETE')) return '#FF3B30';
    if (action.includes('UPDATE')) return '#FF9500';
    if (action.includes('LOGIN')) return '#34C759';
    return '#007AFF';
  };

  const filteredLogs = logs.filter(
    (log) =>
      !search ||
      log.username?.toLowerCase().includes(search.toLowerCase()) ||
      log.action?.toLowerCase().includes(search.toLowerCase())
  );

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
        <Text style={styles.title}>Logs de Auditoria</Text>
        <Text style={styles.subtitle}>Histórico de ações do sistema</Text>
      </View>

      {/* Stats */}
      {stats && (
        <View style={styles.statsSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {stats.map((stat: any, idx: number) => (
              <View key={idx} style={styles.statBadge}>
                <Text style={styles.statAction}>{stat.action}</Text>
                <Text style={styles.statCount}>{stat.count}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Search and Filter */}
      <View style={styles.filterSection}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Procurar utilizador ou ação..."
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <View style={styles.daysFilter}>
          {[7, 30, 90].map((d) => (
            <TouchableOpacity
              key={d}
              style={[styles.dayButton, days === d && styles.dayButtonActive]}
              onPress={() => setDays(d)}
            >
              <Text style={[styles.dayText, days === d && styles.dayTextActive]}>
                {d}d
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Logs List */}
      <FlatList
        data={filteredLogs}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => (
          <LogRow log={item} actionColor={getActionColor(item.action)} />
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="document-outline" size={48} color="#999" />
            <Text style={styles.emptyText}>Nenhum log encontrado</Text>
          </View>
        }
      />
    </View>
  );
}

// Componente da linha de log
interface LogRowProps {
  log: SecurityLog;
  actionColor: string;
}

function LogRow({ log, actionColor }: LogRowProps) {
  const getActionLabel = (action: string) => {
    const map: Record<string, string> = {
      'LOGIN': 'Login',
      'LOGOUT': 'Logout',
      'VIEW_DASHBOARD': 'Ver Dashboard',
      'LIST_USERS': 'Listar Utilizadores',
      'VIEW_USER': 'Ver Utilizador',
      'UPDATE_USER': 'Atualizar Utilizador',
      'DELETE_USER': 'Apagar Utilizador',
      'RESET_PASSWORD': 'Resetar Password',
      'VIEW_LOGS': 'Ver Logs',
    };
    return map[action] || action;
  };

  const timestamp = new Date(log.timestamp);
  const time = timestamp.toLocaleTimeString('pt-PT', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const date = timestamp.toLocaleDateString('pt-PT');

  return (
    <View style={styles.logCard}>
      <View style={[styles.logIcon, { backgroundColor: actionColor + '15' }]}>
        <Ionicons name="checkbox-marked-circle-outline" size={24} color={actionColor} />
      </View>
      <View style={styles.logInfo}>
        <Text style={styles.logAction}>{getActionLabel(log.action)}</Text>
        <Text style={styles.logUser}>{log.username}</Text>
        <View style={styles.logMeta}>
          <Text style={styles.logDate}>{date}</Text>
          <Text style={styles.logTime}>{time}</Text>
          {!log.success && <Text style={styles.logFailed}>Falhou</Text>}
        </View>
      </View>
      <Ionicons
        name={log.success ? 'checkmark-circle-outline' : 'close-circle-outline'}
        size={24}
        color={log.success ? '#34C759' : '#FF3B30'}
      />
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
  statsSection: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  statBadge: {
    marginHorizontal: 8,
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  statAction: {
    fontSize: 10,
    color: '#666',
    fontWeight: '600',
  },
  statCount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    marginTop: 2,
  },
  filterSection: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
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
  daysFilter: {
    flexDirection: 'row',
    gap: 8,
  },
  dayButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  dayButtonActive: {
    backgroundColor: '#007AFF',
  },
  dayText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  dayTextActive: {
    color: '#fff',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 20,
  },
  logCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    gap: 12,
  },
  logIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logInfo: {
    flex: 1,
  },
  logAction: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  logUser: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  logMeta: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  logDate: {
    fontSize: 10,
    color: '#ccc',
  },
  logTime: {
    fontSize: 10,
    color: '#ccc',
  },
  logFailed: {
    fontSize: 10,
    color: '#FF3B30',
    fontWeight: '600',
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
