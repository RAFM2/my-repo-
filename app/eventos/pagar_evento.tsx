import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Modal } from 'react-native';

// Definindo um tipo para Evento
interface Evento {
  id: number;
  nome: string;
  preco: string;
  pago: boolean; // Adicionando propriedade para indicar se o evento foi pago
}

const EventPaymentScreen = () => {
  // Estado com tipo explícito
  const [eventoSelecionado, setEventoSelecionado] = useState<Evento | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [sucessoModalVisible, setSucessoModalVisible] = useState(false); // Para o pop-up de sucesso

  // Lista de eventos com a nova propriedade `pago`
  const [eventos, setEventos] = useState<Evento[]>([
    { id: 1, nome: 'Jantar Convívio', preco: '€€', pago: false },
    { id: 2, nome: 'Evento 2', preco: '###', pago: false },
    { id: 3, nome: 'Evento 3', preco: '###', pago: false },
    { id: 4, nome: 'Evento 4', preco: '###', pago: false },
  ]);

  // Função para lidar com o pagamento do evento
  const handlePagarEvento = () => {
    if (!eventoSelecionado) {
      alert('Selecione um evento para pagar.');
      return;
    }

    // Abre o modal de confirmação
    setModalVisible(true);
  };

  // Função para fechar o modal de pagamento e marcar o evento como pago
  const handleFecharModal = () => {
    // Atualizando o estado do evento selecionado para pago
    if (eventoSelecionado) {
      const eventosAtualizados = eventos.map((evento) =>
        evento.id === eventoSelecionado.id
          ? { ...evento, pago: true }
          : evento
      );
      setEventos(eventosAtualizados);
    }

    setModalVisible(false);
    setSucessoModalVisible(true); // Abre o modal de sucesso
  };

  // Função para fechar o modal de sucesso
  const handleFecharSucessoModal = () => {
    setSucessoModalVisible(false);
    alert('Obrigado!');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image source={require('../../assets/images/logo.png')} style={styles.logoImage} resizeMode="contain" />
      </View>
      <View style={styles.eventsList}>
        {eventos.map((evento) => (
          <TouchableOpacity
            key={evento.id}
            style={[
              styles.eventButton,
              eventoSelecionado?.id === evento.id && styles.eventButtonSelected,
              evento.pago && styles.eventButtonPaid, // Adicionando estilo se pago
            ]}
            onPress={() => setEventoSelecionado(evento)}  // Corrigido: estado agora é do tipo Evento
            disabled={evento.pago} // Desabilita o evento já pago
          >
            <Text style={styles.eventText}>
              {evento.pago ? `${evento.nome} (Pago)` : evento.nome}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.paymentSection}>
        <Text style={styles.paymentLabel}>Eventos por pagar:</Text>
        <View style={styles.selectedEventContainer}>
          <Text style={styles.selectedEventText}>
            {eventoSelecionado ? eventoSelecionado.nome : 'Nenhum evento selecionado'}
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.payButton,
            !eventoSelecionado || eventoSelecionado.pago ? styles.payButtonDisabled : {},
          ]}
          onPress={handlePagarEvento}
          disabled={!eventoSelecionado || eventoSelecionado.pago}
        >
          <Text style={styles.payButtonText}>
            {eventoSelecionado?.pago ? 'Evento Pago' : 'Pagar Evento'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Modal de confirmação do pagamento */}
      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>
              Ao pagar o seu Evento está a ajudar a sua Associação a criar mais Eventos
            </Text>
            <View style={styles.referenceBox}>
              <Text style={styles.referenceText}>Referência: ###</Text>
              <Text style={styles.referenceText}>Entidade: ###</Text>
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleFecharModal}
            >
              <Text style={styles.closeButtonText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal de sucesso após pagamento */}
      <Modal
        transparent={true}
        visible={sucessoModalVisible}
        animationType="fade"
        onRequestClose={() => setSucessoModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>
              Pago com sucesso!
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleFecharSucessoModal}
            >
              <Text style={styles.closeButtonText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoImage: {
    width: 100,
    height: 100,
    marginTop: 20,
  },
  eventsList: {
    marginBottom: 20,
  },
  eventButton: {
    backgroundColor: '#007bff',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
    alignItems: 'center',
  },
  eventButtonSelected: {
    backgroundColor: '#28a745',
  },
  eventButtonPaid: {
    backgroundColor: 'rgba(162, 255, 0, 0.75)',
  },
  eventText: {
    color: '#fff',
    fontSize: 16,
  },
  paymentSection: {
    alignItems: 'center',
  },
  paymentLabel: {
    fontSize: 16,
    marginBottom: 10,
  },
  selectedEventContainer: {
    height: 40,
    width: '100%',
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  selectedEventText: {
    fontSize: 16,
  },
  payButton: {
    backgroundColor: '#dc3545',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
    width: '100%',
  },
  payButtonDisabled: {
    backgroundColor: '#ccc',
  },
  payButtonText: {
    color: '#fff',
    fontSize: 16,
  },

  // Estilos para o modal
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    width: '80%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  modalHeader: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: 'bold',
  },
  referenceBox: {
    backgroundColor: '#EDEDED',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 15,
    alignItems: 'center',
    marginBottom: 20,
    width: '100%',
  },
  referenceText: {
    fontSize: 14,
    color: '#333',
    fontWeight: 'bold',
  },
  closeButton: {
    backgroundColor: '#28a745',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default EventPaymentScreen;
