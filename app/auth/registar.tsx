import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import { register as apiRegister, login as apiLogin, getMe } from "../../services/api";

export default function RegistarScreen() {
  const router = useRouter();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    birthDate: "",
    citizenCard: "",
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleInputChange = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  async function handleRegister() {
    if (!form.username || !form.email || !form.password || !form.confirmPassword) {
      Alert.alert("Erro", "Preenche todos os campos obrigatórios (nome, email, password e confirmação).");
      return;
    }
    
    // Validar formato de email
    const emailRegex = /.+@.+\..+/;
    if (!emailRegex.test(form.email)) {
      Alert.alert("Erro", "Insere um email válido.");
      return;
    }
    
    if (form.password !== form.confirmPassword) {
      Alert.alert("Erro", "As palavras-passe não coincidem.");
      return;
    }

    if (String(form.password).length < 6) {
      Alert.alert("Erro", "A palavra-passe deve ter pelo menos 6 caracteres.");
      return;
    }

    try {
      setLoading(true);
      setErrorMsg(null);
      console.log('register payload', { username: form.username, password: form.password, email: form.email });

      // 1️⃣  cria o utilizador no backend
      await apiRegister(form.username, form.password, {
        email: form.email,
        birthDate: form.birthDate || undefined,
        citizenCard: form.citizenCard || undefined,
      });

      // 2️⃣  login automático
      const { token } = await apiLogin(form.username, form.password);

      // 3️⃣  opcional: obter perfil
      await getMe(token);

      Alert.alert("Sucesso", "Conta criada e sessão iniciada!");
      router.replace("/"); // muda para a tua home
    } catch (e: any) {
      console.error('register error', e);
      let msg = (e && (e.message || String(e))) || "Falha ao registar";
      if (msg.includes("username já existe")) msg = "Nome de utilizador já existe.";
      setErrorMsg(msg);
      Alert.alert("Erro", msg);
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
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.avatarSection}>
            <FontAwesome name="user-plus" size={80} color="#ccc" />
            <Text style={styles.userName}>Criar Conta</Text>
          </View>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Nome Utilizador</Text>
          <TextInput style={styles.input} value={form.username} onChangeText={(v) => handleInputChange("username", v)} />

          <Text style={styles.label}>Email *</Text>
          <TextInput
            style={styles.input}
            value={form.email}
            onChangeText={(v) => handleInputChange("email", v)}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Palavra-passe</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            value={form.password}
            onChangeText={(v) => handleInputChange("password", v)}
          />

          <Text style={styles.label}>Confirmar Palavra-passe</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            value={form.confirmPassword}
            onChangeText={(v) => handleInputChange("confirmPassword", v)}
          />

          <TouchableOpacity style={styles.saveButton} onPress={handleRegister} disabled={loading}>
            <Text style={styles.saveButtonText}>{loading ? "A registar..." : "Registar"}</Text>
          </TouchableOpacity>
          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

          <View style={styles.loginLinkContainer}>
            <Text style={styles.loginText}>Já tem uma conta?</Text>
            <TouchableOpacity onPress={() => router.push("/auth/login")}>
              <Text style={styles.loginLink}>Faça login aqui</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingHorizontal: 20, paddingTop: 40 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  backButton: { position: "absolute", left: 0, top: 10, padding: 10 },
  avatarSection: { alignItems: "center", marginLeft: 110 },
  userName: { marginTop: 10, color: "#000", fontSize: 18, fontWeight: "bold" },
  form: { marginTop: 10 },
  label: { color: "#090909", fontSize: 16, marginBottom: 5 },
  input: { backgroundColor: "#f1f1f1", borderRadius: 6, paddingHorizontal: 10, paddingVertical: 10, marginBottom: 15, fontSize: 16 },
  saveButton: { backgroundColor: "#3275cd", borderRadius: 6, alignItems: "center", paddingVertical: 12, marginTop: 4 },
  saveButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  loginLinkContainer: { flexDirection: "row", justifyContent: "center", marginTop: 16 },
  loginText: { color: "#000", fontSize: 16 },
  loginLink: { color: "#3275cd", fontSize: 16, fontWeight: "bold" },
  errorText: { color: "#d9534f", marginTop: 10, textAlign: "center" },
});
