import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

{
  /Obtém o nome do contato da URL/
}

export default function ContactScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const name = typeof params.name === 'string' ? params.name : (Array.isArray(params.name) ? params.name[0] : '');

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.push("/contactos/contactos")}>
        <Ionicons name="arrow-back" size={24} color="black" />
      </TouchableOpacity>

      <Image source={require("../../assets/images/logo.png")} style={styles.logo} resizeMode="contain" />

      {/* Parte estática para exemplo: */}

      <Text style={styles.title}>Contactos</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Nome:</Text>
        <TextInput style={styles.input} value={name} editable={false} />

        <Text style={styles.label}>NIF:</Text>
        <TextInput style={styles.input} value="12345" editable={false} />

        <Text style={styles.label}>Telefone:</Text>
        <TextInput style={styles.input} value="956 000 111" editable={false} />

        <Text style={styles.label}>Correio Eletrónico:</Text>
        <TextInput
          style={styles.input}
          value="nome@gmail.com"
          editable={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    paddingTop: 40,
  },
  backButton: {
    position: "absolute",
    top: 40,
    left: 20,
    zIndex: 10,
    marginTop: 25,
  },
  logo: {
    width: 80,
    height: 80,
    // resizeMode moved to Image prop for compatibility
    marginTop: 30,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 10,
  },
  card: {
    width: "90%",
    backgroundColor: "#d3d3d3",
    padding: 20,
    borderRadius: 10,
    marginTop: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 10,
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 5,
    backgroundColor: "#fff",
    marginTop:5,
  },
});
