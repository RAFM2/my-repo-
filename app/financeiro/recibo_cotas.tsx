import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';

interface MesPago {
  nome: string;
  pago: boolean;
  valor: number;
}

export default function ReciboCota() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const [isPrinted, setIsPrinted] = useState(false);

  // Decodificar os parâmetros
  const mesesPagosString = typeof params.mesesPagos === 'string' 
    ? params.mesesPagos 
    : Array.isArray(params.mesesPagos) 
      ? params.mesesPagos[0] 
      : '[]';
      
  const mesesPagos: MesPago[] = JSON.parse(mesesPagosString || '[]');
  const totalPago = mesesPagos
    .filter(m => m.pago)
    .reduce((acc, m) => acc + m.valor, 0);

  const dataAtual = new Date();
  const numeroRecibo = Math.floor(Math.random() * 1000000);
  const referenciaPagamento = `REF-${dataAtual.getFullYear()}-${String(numeroRecibo).padStart(6, '0')}`;

  const handleImprimir = () => {
    Alert.alert('Sucesso', 'Recibo preparado para impressão/download.');
    setIsPrinted(true);
  };

  const handleVoltar = () => {
    router.back();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Cabeçalho com botão voltar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleVoltar} style={styles.backButton}>
          <FontAwesome name="arrow-left" size={24} color="#004AAD" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Recibo de Cotas</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Documento de Recibo */}
      <View style={styles.documento}>
        {/* Topo */}
        <View style={styles.topo}>
          <Text style={styles.nomeAssociacao}>Associação Amigos de Guide</Text>
          <Text style={styles.subtexto}>NIF: 501234567</Text>
          <Text style={styles.subtexto}>Rua Guide, Portugal</Text>
        </View>

        {/* Linha divisória */}
        <View style={styles.linhaHorizontal} />

        {/* Título do Recibo */}
        <Text style={styles.titulo}>RECIBO DE PAGAMENTO DE COTAS ASSOCIATIVAS</Text>

        {/* Informações do Recibo */}
        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Número do Recibo:</Text>
            <Text style={styles.infoValor}>{numeroRecibo}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Referência:</Text>
            <Text style={styles.infoValor}>{referenciaPagamento}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Data de Emissão:</Text>
            <Text style={styles.infoValor}>
              {dataAtual.toLocaleDateString('pt-PT', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              })}
            </Text>
          </View>
        </View>

        {/* Linha divisória */}
        <View style={styles.linhaHorizontal} />

        {/* Detalhes dos Pagamentos */}
        <View style={styles.tabelaContainer}>
          <View style={styles.tabelaHeader}>
            <Text style={[styles.tabelaCelula, styles.mes]}>Mês</Text>
            <Text style={[styles.tabelaCelula, styles.valor]}>Valor (€)</Text>
            <Text style={[styles.tabelaCelula, styles.status]}>Status</Text>
          </View>

          {mesesPagos.length > 0 ? (
            mesesPagos.map((mes, index) => (
              <View key={index} style={[styles.tabelaLinha, index % 2 === 0 && styles.linhaAlternada]}>
                <Text style={[styles.tabelaCelula, styles.mes]}>{mes.nome}</Text>
                <Text style={[styles.tabelaCelula, styles.valor]}>
                  € {mes.valor.toFixed(2)}
                </Text>
                <Text style={[styles.tabelaCelula, styles.status, mes.pago && styles.pago]}>
                  {mes.pago ? '✓ Pago' : '○ Pendente'}
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.tabelaLinha}>
              <Text style={styles.tabelaCelula}>Sem registos</Text>
            </View>
          )}
        </View>

        {/* Linha divisória */}
        <View style={styles.linhaHorizontal} />

        {/* Total */}
        <View style={styles.totalContainer}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Meses Pagos:</Text>
            <Text style={styles.totalValor}>{mesesPagos.filter(m => m.pago).length}</Text>
          </View>
          <View style={styles.totalRowDestacado}>
            <Text style={styles.totalLabelDestacado}>TOTAL PAGO:</Text>
            <Text style={styles.totalValorDestacado}>
              €{totalPago.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Linha divisória */}
        <View style={styles.linhaHorizontal} />

        {/* Notas e Assinatura */}
        <View style={styles.notasContainer}>
          <Text style={styles.notasTitle}>Notas:</Text>
          <Text style={styles.notasTexto}>
            Este recibo confirma o pagamento de cotas associativas. Conserve este documento para seus registos.
          </Text>
          <Text style={styles.notasTexto}>
            Para dúvidas, contacte a administração da associação.
          </Text>
        </View>

        {/* Linha divisória */}
        <View style={styles.linhaHorizontal} />

        {/* Rodapé */}
        <View style={styles.rodape}>
          <Text style={styles.rodapeTexto}>
            Documento gerado em: {dataAtual.toLocaleString('pt-PT')}
          </Text>
          <Text style={styles.rodapeTexto}>
            {isPrinted ? '✓ Documento impresso/descarregado' : 'Documento digital'}
          </Text>
        </View>
      </View>

      {/* Botões de Ação */}
      <View style={styles.botoesContainer}>
        <TouchableOpacity style={styles.botaoImprimir} onPress={handleImprimir}>
          <FontAwesome name="print" size={18} color="#fff" />
          <Text style={styles.botaoTexto}>Imprimir / Descarregar PDF</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botaoFechar} onPress={handleVoltar}>
          <FontAwesome name="times" size={18} color="#fff" />
          <Text style={styles.botaoTexto}>Fechar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 10,
    paddingTop: 10,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 10,
  },

  backButton: {
    padding: 8,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#004AAD',
  },

  documento: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },

  topo: {
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#004AAD',
    paddingBottom: 15,
  },

  nomeAssociacao: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#004AAD',
    marginBottom: 5,
  },

  subtexto: {
    fontSize: 12,
    color: '#666',
    marginVertical: 2,
  },

  linhaHorizontal: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 15,
  },

  titulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
    marginBottom: 20,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  infoContainer: {
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 6,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },

  infoLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },

  infoValor: {
    fontSize: 13,
    color: '#004AAD',
    fontWeight: 'bold',
  },

  tabelaContainer: {
    marginVertical: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    overflow: 'hidden',
  },

  tabelaHeader: {
    flexDirection: 'row',
    backgroundColor: '#004AAD',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },

  tabelaCelula: {
    fontSize: 12,
    color: '#333',
    fontWeight: '600',
  },

  tabelaHeaderCelula: {
    color: '#fff',
  },

  mes: {
    flex: 1,
    textAlign: 'left',
  },

  valor: {
    flex: 0.8,
    textAlign: 'right',
  },

  status: {
    flex: 0.7,
    textAlign: 'center',
  },

  tabelaLinha: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },

  linhaAlternada: {
    backgroundColor: '#f9f9f9',
  },

  pago: {
    color: '#28A745',
    fontWeight: 'bold',
  },

  totalContainer: {
    marginVertical: 15,
  },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingVertical: 8,
  },

  totalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },

  totalValor: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },

  totalRowDestacado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#004AAD',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 6,
  },

  totalLabelDestacado: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },

  totalValorDestacado: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFDD00',
  },

  notasContainer: {
    marginVertical: 15,
    paddingHorizontal: 10,
  },

  notasTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },

  notasTexto: {
    fontSize: 11,
    color: '#666',
    lineHeight: 18,
    marginBottom: 6,
  },

  rodape: {
    alignItems: 'center',
    paddingVertical: 10,
  },

  rodapeTexto: {
    fontSize: 10,
    color: '#999',
    marginVertical: 2,
  },

  botoesContainer: {
    flexDirection: 'column',
    gap: 10,
    marginTop: 20,
    marginBottom: 20,
  },

  botaoImprimir: {
    flexDirection: 'row',
    backgroundColor: '#28A745',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  botaoFechar: {
    flexDirection: 'row',
    backgroundColor: '#6c757d',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  botaoTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
