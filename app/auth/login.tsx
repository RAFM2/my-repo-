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
import { useAuth } from "../../context/AuthContext"; 

function LoginScreenContent() {
  const router = useRouter();
  const { signIn } = useAuth(); 

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      Alert.alert("Erro", "Preenche todos os campos.");
      return;
    }

    try {
      setLoading(true);
      await signIn(email, password);
      router.replace("/");
    } catch (e: any) {
      Alert.alert("Erro", e?.message || "Falha no login.");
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
            name="user-circle"
            size={80}
            color="#ccc"
            style={{ marginBottom: 20 }}
          />

        <Text style={styles.title}>Iniciar Sessão</Text>

        {/* CAMPO DE EMAIL */}
        <TextInput
          style={styles.input}
          placeholder="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        {/* CAMPO DE PASSWORD */}
        <TextInput
          style={styles.input}
          placeholder="Palavra-passe"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Entrar</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/auth/esqueci-senha")}
          style={{ marginTop: 12 }}
        >
          <Text style={styles.link}>Esqueci a palavra-passe</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/auth/registar")}
          style={{ marginTop: 16 }}
        >
          <Text style={styles.link}>Criar conta</Text>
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

export default function LoginScreen() {
  return <LoginScreenContent />;
}
