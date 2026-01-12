
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const ReservationSuccessScreen = ({ navigation }) => {
  const handleOkPress = () => {
    alert('Obrigado!');
  };

  return (
    <View style={styles.container}>
      <View style={styles.messageBox}>
        <Text style={styles.successMessage}>A sua reserva foi Validada com sucesso</Text>
        <TouchableOpacity style={styles.okButton} onPress={handleOkPress}>
          <Text style={styles.okButtonText}>OK</Text>
          
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  messageBox: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    width: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  successMessage: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: 'bold',
  },
  okButton: {
    backgroundColor: '#28a745',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  okButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ReservationSuccessScreen;
