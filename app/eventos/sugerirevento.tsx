import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { useRouter } from "expo-router";

const SugerirEventoScreen = () => {
  const router = useRouter();

  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventResponsible, setEventResponsible] = useState("");

  const handleSubmit = () => {
    if (!eventName || !eventDate || !eventLocation || !eventResponsible) {
      Alert.alert("Erro", "Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    Alert.alert(
      "Evento sugerido",
      "O seu evento irá ser revisto. Após a revisão terá a classificação de apto ou não apto.",
      [{ text: "OK", onPress: () => console.log("Evento enviado") }]
    );
  };

  return (
    <View style={styles.container}>
      {/* SETA IGUAL À DA PÁGINA "REGISTAR" */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={styles.backButton}
      >
        <FontAwesome name="arrow-left" size={24} color="black" />
      </TouchableOpacity>

      <Text style={styles.title}>Sugerir evento</Text>

      <TextInput
        style={styles.input}
        placeholder="Nome evento"
        value={eventName}
        onChangeText={setEventName}
      />
      <TextInput
        style={styles.input}
        placeholder="Data (mm/dd/yyyy)"
        value={eventDate}
        onChangeText={setEventDate}
      />
      <TextInput
        style={styles.input}
        placeholder="Local"
        value={eventLocation}
        onChangeText={setEventLocation}
      />
      <TextInput
        style={styles.textArea}
        placeholder="Descrição"
        value={eventDescription}
        onChangeText={setEventDescription}
        multiline
      />
      <TextInput
        style={styles.input}
        placeholder="Responsável"
        value={eventResponsible}
        onChangeText={setEventResponsible}
      />

      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Sugerir Evento</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f8f9fa",
    paddingTop: 50,              // igual ao "Registar"
    position: "relative",
  },
  backButton: {
    position: "absolute",
    top: 20,
    left: 20,
    padding: 10,
    marginTop: 27,               // igual ao "Registar"
    zIndex: 9999,                // garante que fica acima do ícone do menu
    elevation: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    marginTop: 33,               // igual ao "Registar"
  },
  input: {
    height: 40,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 10,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
  },
  textArea: {
    height: 80,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 10,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
    textAlignVertical: "top",
  },
  button: {
    backgroundColor: "#3275cdff",
    padding: 10,
    borderRadius: 5,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
  },
});

export default SugerirEventoScreen;
