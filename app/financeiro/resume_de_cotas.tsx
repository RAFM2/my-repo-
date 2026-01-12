import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  FlatList,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuth } from '../../context/AuthContext';
import { getMembershipPayments, requestMembershipPayment, Payment } from '../../services/api';

interface Mes {
  nome: string;
  pago: boolean;
  valor: number;
}

const ResumoPagamentos: React.FC = () => {
  const router = useRouter();
  const { token, user, refreshMe } = useAuth();
  const PAYMENT_ENTITY = '25356';
  const PAYMENT_REFERENCE = '123456789';
  
  const [meses, setMeses] = useState<Mes[]>([
    { nome: 'JAN', pago: false, valor: 6 },
    { nome: 'FEV', pago: false, valor: 6 },
    { nome: 'MAR', pago: false, valor: 6 },
    { nome: 'ABR', pago: false, valor: 6 },
    { nome: 'MAI', pago: false, valor: 6 },
    { nome: 'JUN', pago: false, valor: 6 },
    { nome: 'JUL', pago: false, valor: 6 },
    { nome: 'AGO', pago: false, valor: 6 },
    { nome: 'SET', pago: false, valor: 6 },
    { nome: 'OUT', pago: false, valor: 6 },
    { nome: 'NOV', pago: false, valor: 6 },
    { nome: 'DEZ', pago: false, valor: 6 },
  ]);

  const [mesesSelecionados, setMesesSelecionados] = useState<string[]>([]);
  const [modalVisivel, setModalVisivel] = useState<boolean>(false);
  const [mesAtual, setMesAtual] = useState<string>('');
  const [membershipAtiva, setMembershipAtiva] = useState<boolean>(false);
  const [paying, setPaying] = useState<boolean>(false);
  const [referencia, setReferencia] = useState<string>('');
  const [ultimoPagamento, setUltimoPagamento] = useState<Payment | null>(null);

  useEffect(() => {
    const dataAtual = new Date();
    const indiceMes = dataAtual.getMonth();
    const nomesMeses = [
      'JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN',
      'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'
    ];
    setMesAtual(nomesMeses[indiceMes]);
  }, []);

  useEffect(() => {
    setMembershipAtiva(Boolean(user?.isMember));
    if (user?.isMember) {
      // Marca todos os meses como pagos quando a associação está ativa
      setMeses((prev) => prev.map((m) => ({ ...m, pago: true })));
    }
  }, [user]);

  useEffect(() => {
    const fetchPayments = async () => {
      if (!token) return;
      try {
        const res = await getMembershipPayments(token);
        if (res.payments && res.payments.length > 0) {
          const first = res.payments[0];
          setUltimoPagamento(first);
          setReferencia(first.transaction_ref || '');
        }
      } catch (e: any) {
        console.log('Erro ao buscar pagamentos de cotas', e?.message || e);
      }
    };
    fetchPayments();
  }, [token]);

  const pagarCota = async (): Promise<void> => {
    if (!token) {
      Alert.alert('Sessão expirada', 'Inicie sessão para pagar as cotas.');
      return;
    }

    const valorTotal = meses
      .filter((mes) => mesesSelecionados.includes(mes.nome))
      .reduce((acc, mes) => acc + mes.valor, 0);

    if (!valorTotal) {
      Alert.alert('Seleciona meses', 'Escolhe pelo menos um mês para gerar a referência.');
      return;
    }

    setPaying(true);
    try {
      const res = await requestMembershipPayment(token, valorTotal || 0);
      setUltimoPagamento(res.payment);
      Alert.alert(
        'Pagamento registado',
        `Entidade: ${PAYMENT_ENTITY}\nReferência: ${PAYMENT_REFERENCE}\nValor: ${valorTotal.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}\n\nAguarda confirmação do administrador.`
      );
      setMesesSelecionados([]);
      refreshMe();
    } catch (e: any) {
      Alert.alert('Erro ao registar pagamento', e?.message || 'Tenta novamente mais tarde');
    } finally {
      setPaying(false);
    }
  };

  const alternarModal = (): void => {
    setModalVisivel(!modalVisivel);
  };

  const totalPago = meses
    .filter((mes) => mes.pago)
    .reduce((acc, mes) => acc + mes.valor, 0);

  const totalEmDivida = meses
    .filter((mes) => !mes.pago)
    .reduce((acc, mes) => acc + mes.valor, 0);

  const pagarTodos = async () => {
    if (!token) {
      Alert.alert('Sessão expirada', 'Inicie sessão para pagar as cotas.');
      return;
    }
    const valorTotal = meses.reduce((acc, mes) => acc + mes.valor, 0);
    setPaying(true);
    try {
      const res = await requestMembershipPayment(token, valorTotal || 0);
      setUltimoPagamento(res.payment);
      Alert.alert(
        'Pagamento registado',
        `Entidade: ${PAYMENT_ENTITY}\nReferência: ${PAYMENT_REFERENCE}\nValor: ${valorTotal.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}\n\nAguarda confirmação do administrador.`
      );
      refreshMe();
    } catch (e: any) {
      Alert.alert('Erro ao registar pagamento', e?.message || 'Tenta novamente mais tarde');
    } finally {
      setPaying(false);
    }
  };

  const selecionarMes = (mesNome: string): void => {
    setMesesSelecionados((prevSelecionados) =>
      prevSelecionados.includes(mesNome)
        ? prevSelecionados.filter((mes) => mes !== mesNome)
        : [...prevSelecionados, mesNome]
    );
  };

  const gerarRecibo = () => {
    const mesesPagos = meses.filter((mes) => mes.pago);
    if (mesesPagos.length === 0) {
      Alert.alert('Sem cotas pagas', 'Precisa pagar pelo menos uma cota para gerar recibo.');
      return;
    }
    router.push({
      pathname: '/financeiro/recibo_cotas',
      params: { mesesPagos: JSON.stringify(mesesPagos), totalPago }
    });
  };

  const irParaNavBar = () => {
    router.back();
  };

  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity style={styles.setaContainer} onPress={irParaNavBar}>
        <Ionicons name="arrow-back" size={30} color="#000" />
      </TouchableOpacity>

      <Text style={styles.titulo}>Resumo de Cotas:</Text>
      <View style={styles.statusRow}>
        <Text style={styles.statusLabel}>Estado de Sócio:</Text>
        <Text style={[styles.statusValue, membershipAtiva ? styles.statusAtivo : styles.statusInativo]}>
          {membershipAtiva ? 'Ativo' : 'Não ativo'}
        </Text>
      </View>

      <View style={styles.cardReferencia}>
        <Text style={styles.cardTitulo}>Referência para pagar cotas</Text>
        
        <View style={styles.cardRow}>
          <Text style={styles.cardLabel}>Entidade:</Text>
          <Text style={styles.cardConteudo}>{PAYMENT_ENTITY}</Text>
        </View>
        
        <View style={styles.cardRow}>
          <Text style={styles.cardLabel}>Referência:</Text>
          <Text style={styles.cardReferenceValue}>{PAYMENT_REFERENCE}</Text>
        </View>
        
        {ultimoPagamento && (
          <View style={styles.cardRow}>
            <Text style={styles.cardLabel}>Valor:</Text>
            <Text style={styles.cardValorAmount}>
              {ultimoPagamento.amount.toLocaleString('pt-PT', { 
                style: 'currency', 
                currency: 'EUR',
                minimumFractionDigits: 2 
              })}
            </Text>
          </View>
        )}
        
        {ultimoPagamento && ultimoPagamento.status === 'approved' && (
          <Text style={[styles.cardStatus, styles.statusApproved]}>
            ✓ Aprovado e ativado
          </Text>
        )}
      </View>

      <View style={styles.grafico}>
        {meses.map((mes, index) => (
          <View key={index} style={styles.barraContainer}>
            {mes.pago && <Text style={styles.verificado}>✔</Text>}
            <View
              style={[
                styles.barra,
                {
                  backgroundColor: mes.pago ? '#28A745' : '#ccc',
                  height: mes.pago ? 100 : 60,
                },
              ]}
            />
            <Text style={styles.mesLabel}>{mes.nome}</Text>
            <Text style={styles.valorLabel}>€ {mes.valor.toLocaleString('pt-PT')}</Text>
          </View>
        ))}
      </View>

      <View style={styles.totaisContainer}>
        <Text style={styles.totalTexto}>
          Total Pago: € {totalPago.toLocaleString('pt-PT', { minimumFractionDigits: 2 })}
        </Text>
        <Text style={styles.totalDividaTexto}>
          Total em Dívida: € {totalEmDivida.toLocaleString('pt-PT', { minimumFractionDigits: 2 })}
        </Text>
      </View>

      <Text style={styles.subtitulo}>Selecione um ou mais meses para pagar:</Text>

      <TouchableOpacity style={styles.input} onPress={alternarModal}>
        <Text style={styles.inputTexto}>
          {mesesSelecionados.length > 0 ? mesesSelecionados.join(', ') : 'Selecionar meses'}
        </Text>
      </TouchableOpacity>

      <Modal
        transparent={true}
        animationType="slide"
        visible={modalVisivel}
        onRequestClose={alternarModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitulo}>Selecione um ou mais meses</Text>
            <FlatList
              data={meses}
              keyExtractor={(item) => item.nome}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.modalOpcao,
                    mesesSelecionados.includes(item.nome) && styles.selectedModalOption,
                  ]}
                  onPress={() => selecionarMes(item.nome)}
                >
                  <Text style={styles.modalOpcaoTexto}>{item.nome}</Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={styles.botaoFecharModal} onPress={alternarModal}>
              <Text style={styles.botaoFecharModalTexto}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <TouchableOpacity style={[styles.botaoAzul, paying && styles.botaoDisabled]} onPress={pagarCota} disabled={paying}>
        {paying ? <ActivityIndicator color="#fff" /> : <Text style={styles.textoBotao}>Pagar Cotas Selecionadas</Text>}
      </TouchableOpacity>

      <TouchableOpacity style={[styles.botaoAzul, paying && styles.botaoDisabled]} onPress={pagarTodos} disabled={paying}>
        {paying ? <ActivityIndicator color="#fff" /> : <Text style={styles.textoBotao}>Pagar Todas as Cotas</Text>}
      </TouchableOpacity>

      <TouchableOpacity style={styles.botaoAzul} onPress={gerarRecibo}>
        <Text style={styles.textoBotao}>Gerar Recibo</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#004AAD',
    marginTop: 60,
    textAlign: 'center',
  },
  statusRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 12, gap: 8 },
  statusLabel: { fontSize: 16, color: '#333' },
  statusValue: { fontSize: 16, fontWeight: 'bold' },
  statusAtivo: { color: '#28A745' },
  statusInativo: { color: '#D12B2B' },
  cardReferencia: {
    marginTop: 16,
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#F4F6FB',
    borderWidth: 1,
    borderColor: '#D9E2F3',
  },
  cardTitulo: { fontSize: 16, fontWeight: 'bold', color: '#0B2E6E', marginBottom: 10 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, alignItems: 'center' },
  cardLabel: { fontSize: 14, color: '#555', fontWeight: '600' },
  cardConteudo: { fontSize: 14, color: '#004AAD', fontWeight: 'bold' },
  cardReferenceValue: { fontSize: 16, color: '#D12B2B', fontWeight: 'bold' },
  cardValorAmount: { fontSize: 16, color: '#28A745', fontWeight: 'bold' },
  cardStatus: { fontSize: 13, marginTop: 8, color: '#666', fontStyle: 'italic' },
  statusPending: { color: '#FF9800' },
  statusApproved: { color: '#28A745', fontStyle: 'normal', fontWeight: 'bold' },
  setaContainer: { position: 'absolute', top: 30, left: 10, zIndex: 1 },
  grafico: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  barraContainer: { alignItems: 'center', width: '8%' },
  barra: { width: '100%', borderRadius: 5, marginBottom: 5 },
  mesLabel: { fontSize: 12, fontWeight: 'bold', marginTop: 5 },
  valorLabel: { fontSize: 10, color: '#555' },
  verificado: { color: 'green', fontSize: 18, fontWeight: 'bold', marginBottom: 5 },
  totaisContainer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#004AAD',
    borderRadius: 10,
    alignItems: 'center',
  },
  totalTexto: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  totalDividaTexto: { fontSize: 16, fontWeight: 'bold', color: '#FFDD00' },
  input: {
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    marginVertical: 10,
  },
  inputTexto: { fontSize: 16 },
  subtitulo: { fontSize: 18, marginTop: 20, fontWeight: 'bold' },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContainer: { backgroundColor: '#fff', padding: 20, borderRadius: 10, width: '80%' },
  modalTitulo: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  modalOpcao: { padding: 10, borderBottomWidth: 1, borderBottomColor: '#ccc' },
  modalOpcaoTexto: { fontSize: 16 },
  selectedModalOption: { backgroundColor: '#004AAD', opacity: 0.8 },
  botaoFecharModal: {
    backgroundColor: '#004AAD',
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
    alignItems: 'center',
  },
  botaoFecharModalTexto: { color: '#fff', fontSize: 16 },
  botaoAzul: {
    backgroundColor: '#004AAD',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 10,
  },
  botaoDisabled: { opacity: 0.7 },
  textoBotao: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default ResumoPagamentos;
