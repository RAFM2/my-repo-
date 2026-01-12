import React, { useEffect, useState } from 'react';
import { ScrollView, View, Alert, StyleSheet } from 'react-native';
import { Text, Button, List, TextInput, Portal, Dialog, ActivityIndicator, Card, Chip } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

interface MembershipPayment {
  id: number;
  user_id: number;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  transaction_ref?: string;
  user?: {
    username: string;
    email?: string;
  };
}

function AdminPaymentsContent() {
  const router = useRouter();
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState<MembershipPayment[]>([]);
  const [selectedPayment, setSelectedPayment] = useState<MembershipPayment | null>(null);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    loadPayments();
  }, [user]);

  const loadPayments = async () => {
    setLoading(true);
    try {
      // Simular dados de pagamento - em produção seria uma chamada à API
      const mockPayments: MembershipPayment[] = [
        {
          id: 1,
          user_id: 2,
          amount: 36,
          status: 'pending',
          created_at: new Date(Date.now() - 86400000).toISOString(),
          transaction_ref: 'REF-2026-001234',
          user: { username: 'joao', email: 'joao@example.com' }
        },
        {
          id: 2,
          user_id: 3,
          amount: 18,
          status: 'pending',
          created_at: new Date(Date.now() - 172800000).toISOString(),
          transaction_ref: 'REF-2026-005678',
          user: { username: 'maria', email: 'maria@example.com' }
        },
        {
          id: 3,
          user_id: 4,
          amount: 6,
          status: 'approved',
          created_at: new Date(Date.now() - 259200000).toISOString(),
          transaction_ref: 'REF-2026-009012',
          user: { username: 'pedro', email: 'pedro@example.com' }
        },
      ];
      setPayments(mockPayments);
    } catch (e) {
      console.warn('Error loading payments', e);
      Alert.alert('Erro', 'Não foi possível carregar os pagamentos');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!selectedPayment || !token) return;
    
    try {
      // Aqui seria uma chamada à API para aprovar
      setPayments(prev => 
        prev.map(p => 
          p.id === selectedPayment.id 
            ? { ...p, status: 'approved' }
            : p
        )
      );
      Alert.alert('Sucesso', `Pagamento de €${selectedPayment.amount} aprovado!`);
      setDialogVisible(false);
      setSelectedPayment(null);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível aprovar o pagamento');
    }
  };

  const handleReject = async () => {
    if (!selectedPayment || !token || !rejectionReason.trim()) {
      Alert.alert('Erro', 'Introduza um motivo para rejeitar');
      return;
    }

    try {
      // Aqui seria uma chamada à API para rejeitar
      setPayments(prev => 
        prev.map(p => 
          p.id === selectedPayment.id 
            ? { ...p, status: 'rejected' }
            : p
        )
      );
      Alert.alert('Sucesso', 'Pagamento rejeitado');
      setDialogVisible(false);
      setSelectedPayment(null);
      setRejectionReason('');
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível rejeitar o pagamento');
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'approved': return '#28A745';
      case 'pending': return '#FF9800';
      case 'rejected': return '#D12B2B';
      default: return '#666';
    }
  };

  const getStatusLabel = (status: string) => {
    switch(status) {
      case 'approved': return '✓ Aprovado';
      case 'pending': return '⏱ Pendente';
      case 'rejected': return '✗ Rejeitado';
      default: return 'Desconhecido';
    }
  };

  const pendingCount = payments.filter(p => p.status === 'pending').length;
  const approvedCount = payments.filter(p => p.status === 'approved').length;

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
        <Text variant="headlineMedium">Pagamentos de Cotas</Text>
        <Button icon="refresh-cw" onPress={loadPayments}>
          Atualizar
        </Button>
      </View>

      {/* Estatísticas */}
      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content>
            <Text variant="bodyMedium" style={styles.statLabel}>Pendentes</Text>
            <Text variant="displaySmall" style={[styles.statNumber, { color: '#FF9800' }]}>{pendingCount}</Text>
          </Card.Content>
        </Card>
        <Card style={styles.statCard}>
          <Card.Content>
            <Text variant="bodyMedium" style={styles.statLabel}>Aprovados</Text>
            <Text variant="displaySmall" style={[styles.statNumber, { color: '#28A745' }]}>{approvedCount}</Text>
          </Card.Content>
        </Card>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 16 }} />
      ) : (
        <View>
          {payments.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text variant="bodyLarge">Nenhum pagamento registado</Text>
            </View>
          ) : (
            payments.map((payment) => (
              <Card
                key={payment.id}
                style={[
                  styles.paymentCard,
                  { borderLeftColor: getStatusColor(payment.status) }
                ]}
              >
                <Card.Content>
                  <View style={styles.paymentHeader}>
                    <View style={styles.userInfo}>
                      <Text variant="titleMedium" style={styles.username}>
                        {payment.user?.username || 'Utilizador'}
                      </Text>
                      <Text variant="bodySmall" style={styles.email}>
                        {payment.user?.email || 'N/A'}
                      </Text>
                    </View>
                    <Chip
                      style={{ backgroundColor: getStatusColor(payment.status) }}
                      textStyle={{ color: '#FFF' }}
                    >
                      {getStatusLabel(payment.status)}
                    </Chip>
                  </View>

                  <View style={styles.paymentDetails}>
                    <View style={styles.detailRow}>
                      <Text variant="bodySmall" style={styles.label}>Valor:</Text>
                      <Text variant="titleSmall" style={styles.amount}>
                        €{payment.amount.toFixed(2)}
                      </Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text variant="bodySmall" style={styles.label}>Referência:</Text>
                      <Text variant="bodySmall" style={styles.reference}>
                        {payment.transaction_ref}
                      </Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text variant="bodySmall" style={styles.label}>Data:</Text>
                      <Text variant="bodySmall" style={styles.date}>
                        {new Date(payment.created_at).toLocaleDateString('pt-PT')}
                      </Text>
                    </View>
                  </View>

                  {payment.status === 'pending' && (
                    <Button
                      mode="contained"
                      onPress={() => {
                        setSelectedPayment(payment);
                        setDialogVisible(true);
                      }}
                      style={styles.confirmButton}
                      icon="check"
                    >
                      Processar
                    </Button>
                  )}
                </Card.Content>
              </Card>
            ))
          )}
        </View>
      )}

      {/* Dialog */}
      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => {
          setDialogVisible(false);
          setRejectionReason('');
        }}>
          <Dialog.Title>Processar Pagamento</Dialog.Title>
          <Dialog.Content>
            {selectedPayment && (
              <>
                <Text variant="bodyMedium" style={styles.dialogText}>
                  Utilizador: <Text style={{ fontWeight: 'bold' }}>{selectedPayment.user?.username}</Text>
                </Text>
                <Text variant="bodyMedium" style={styles.dialogText}>
                  Valor: <Text style={{ fontWeight: 'bold', color: '#28A745' }}>€{selectedPayment.amount.toFixed(2)}</Text>
                </Text>
                <Text variant="bodySmall" style={styles.dialogText}>
                  Ref: {selectedPayment.transaction_ref}
                </Text>

                <TextInput
                  label="Motivo da rejeição (opcional)"
                  value={rejectionReason}
                  onChangeText={setRejectionReason}
                  multiline
                  numberOfLines={3}
                  mode="outlined"
                  placeholder="Se rejeitar, descreva o motivo..."
                  style={{ marginTop: 16 }}
                />
              </>
            )}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => {
              setDialogVisible(false);
              setRejectionReason('');
            }}>Cancelar</Button>
            
            {rejectionReason.trim() && (
              <Button
                onPress={handleReject}
                textColor="#D12B2B"
              >
                Rejeitar
              </Button>
            )}
            
            <Button
              mode="contained"
              onPress={handleApprove}
              buttonColor="#28A745"
            >
              Aprovar
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

export default function AdminPayments() {
  try {
    return <AdminPaymentsContent />;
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
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  statLabel: {
    color: '#666',
    fontSize: 12,
    marginBottom: 4,
  },
  statNumber: {
    fontWeight: '700',
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  paymentCard: {
    marginBottom: 12,
    borderLeftWidth: 4,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfo: {
    flex: 1,
  },
  username: {
    marginBottom: 2,
  },
  email: {
    color: '#666',
  },
  paymentDetails: {
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    color: '#666',
  },
  amount: {
    fontWeight: '700',
    color: '#004AAD',
  },
  reference: {
    color: '#666',
    fontSize: 11,
  },
  date: {
    color: '#999',
  },
  confirmButton: {
    marginTop: 12,
  },
  dialogText: {
    marginBottom: 12,
  },
});
