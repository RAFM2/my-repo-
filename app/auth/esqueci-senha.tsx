import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  SafeAreaView,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { GestureDetector, Gesture } from "react-native-gesture-handler";

async function resetPassword(username: string, email: string, newPassword: string) {
  const API = process.env.EXPO_PUBLIC_API_URL || "http://127.0.0.1:3001";
  const res = await fetch(`${API}/api/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, newPassword }),
  });
  if (!res.ok) {
    const text = await res.text();
    try {
      const json = JSON.parse(text);
      throw new Error(json.error || json.message || text || `HTTP ${res.status}`);
    } catch {
      throw new Error(text || `HTTP ${res.status}`);
    }
  }
  return res.json();
}

function ForgotPasswordContent() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleReset() {
    if (!username || !email || !newPassword) {
      Alert.alert("Erro", "Preenche todos os campos.");
      return;
    }

    try {
      setLoading(true);
      await resetPassword(username, email, newPassword);
      Alert.alert("Sucesso", "Palavra-passe atualizada com sucesso!", [
        { text: "OK", onPress: () => router.replace("/auth/login") },
      ]);
    } catch (e: any) {
      Alert.alert("Erro", e?.message || "Falha ao resetar palavra-passe.");
    } finally {
      setLoading(false);
    }
  }

  const swipeGesture = Gesture.Pan()
    .activeOffsetX([10, Number.MAX_VALUE])
    .onEnd((event) => {
      if (event.translationX > 100 && event.velocityX > 0) {
        router.back();
      }
    });

  return (
    <GestureDetector gesture={swipeGesture}>
      <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <FontAwesome
          name="lock"
          size={80}
          color="#ccc"
          style={{ marginBottom: 20 }}
        />

        <Text style={styles.title}>Recuperar Palavra-Passe</Text>
        <Text style={styles.subtitle}>
          Insere o teu username, email e a nova senha
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Username"
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
        />

        <TextInput
          style={styles.input}
          placeholder="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Nova Palavra-passe"
          secureTextEntry
          value={newPassword}
          onChangeText={setNewPassword}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleReset}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Alterar Palavra-passe</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.back()}
          style={{ marginTop: 16 }}
        >
          <Text style={styles.link}>Voltar ao Login</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  inner: {
    width: "80%",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#3275cd",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  link: {
    color: "#3275cd",
    textAlign: "center",
    fontSize: 16,
  },
});

export default function ForgotPasswordScreen() {
  return <ForgotPasswordContent />;
}
