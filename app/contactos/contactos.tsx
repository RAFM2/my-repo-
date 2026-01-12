import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons"; // Certifique-se de importar o Ionicons
import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";
import { Avatar } from "react-native-paper";

const contacts = [
  { id: "1", name: "António", gender: "male" },
  { id: "2", name: "Maria", gender: "female" },
  { id: "3", name: "Albino", gender: "male" },
  { id: "4", name: "Joana", gender: "female" },
];

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* Botão de voltar */}
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color="black" />
      </TouchableOpacity>

      <Text style={styles.title}>Contactos</Text>
      
      <FlatList
        data={contacts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.contactItem}>
            <Avatar.Icon
              size={40}
              icon={item.gender === "male" ? "human-male" : "human-female"}
              style={styles.avatar}
            />
            <TextInput style={styles.input} value={item.name} editable={false} />

            {/* Navega para a tela de contato */}
            <TouchableOpacity
              style={styles.button}
              onPress={() => router.push(`/contactos/contacto?name=${item.name}`)}
            >
              <Text style={styles.buttonText}>Contactos</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
    backgroundColor: "#fff",
  },
  backButton: {
    position: "absolute",
    top: 40,
    left: 20,
    zIndex: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    marginTop: 80, // Ajuste para não sobrepor o ícone de voltar
    alignSelf: "center",
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    width: "100%",
  },
  avatar: {
    backgroundColor: "#000",
    marginRight: 10,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 5,
    backgroundColor: "#f9f9f9",
  },
  button: {
    backgroundColor: "green",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 5,
    marginLeft: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
