// app/perfil/editarperfil.tsx
import React, { useEffect, useState } from "react";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import { useRouter } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import { getMe, updateMe } from "../../services/api";

function EditarPerfilScreenContent() {
  const router = useRouter();
  const { token, user, refreshMe } = useAuth();
  const [form, setForm] = useState({ email: "", birthDate: "", citizenCard: "" });
  const [errors, setErrors] = useState<{ email?: string; birthDate?: string; citizenCard?: string }>({});
  const [touched, setTouched] = useState<{ email?: boolean; birthDate?: boolean; citizenCard?: boolean }>({});
  const [loading, setLoading] = useState(false);

  const swipeGesture = Gesture.Pan()
    .activeOffsetX([10, Number.MAX_VALUE])
    .onEnd((event) => {
      if (event.translationX > 100 && event.velocityX > 0) {
        router.back();
      }
    });

  useEffect(() => {
    async function load() {
      if (!token) return;
      try {
        const me = await getMe(token);
        setForm({
          email: me.user.email ?? "",
          birthDate: me.user.birthDate ?? "",
          citizenCard: me.user.citizenCard ?? "",
        });
      } catch (e) {
        Alert.alert("Erro", "Não foi possível carregar o perfil.");
      }
    }
    load();
  }, [token]);

  function validateEmail(v: string) {
    if (!v) return undefined;
    const ok = /.+@.+\..+/.test(v);
    return ok ? undefined : "Email inválido";
  }
  function validateBirthDate(v: string) {
    if (!v) return undefined;
    const ok = /^\d{4}-\d{2}-\d{2}$/.test(v);
    return ok ? undefined : "Data deve ser YYYY-MM-DD";
  }
  function validateCitizenCard(v: string) {
    if (!v) return undefined;
    const ok = /^[0-9A-Za-z]{5,}$/.test(v);
    return ok ? undefined : "Cartão inválido";
  }

  function maskDate(input: string) {
    const digits = input.replace(/[^0-9]/g, "");
    const y = digits.slice(0, 4);
    const m = digits.slice(4, 6);
    const d = digits.slice(6, 8);
    let out = y;
    if (m) out += "-" + m;
    if (d) out += "-" + d;
    return out.slice(0, 10);
  }

  function setField<K extends keyof typeof form>(key: K, value: string) {
    const val = key === "birthDate" ? maskDate(value) : value;
    setForm((prev) => ({ ...prev, [key]: val }));
    const nextErrors = { ...errors };
    if (key === "email") nextErrors.email = validateEmail(val) ;
    if (key === "birthDate") nextErrors.birthDate = validateBirthDate(val);
    if (key === "citizenCard") nextErrors.citizenCard = validateCitizenCard(val);
    setErrors(nextErrors);
  }

  async function save() {
    if (!token) return;
    const e = {
      email: validateEmail(form.email),
      birthDate: validateBirthDate(form.birthDate),
      citizenCard: validateCitizenCard(form.citizenCard),
    };
    setErrors(e);
    setTouched({ email: true, birthDate: true, citizenCard: true });
    if (e.email || e.birthDate || e.citizenCard) {
      return;
    }
    try {
      setLoading(true);
      await updateMe(token, form);
      await refreshMe();
      Alert.alert("Sucesso", "Perfil atualizado!");
    } catch (e: any) {
      Alert.alert("Erro", e?.message || "Falha ao atualizar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <GestureDetector gesture={swipeGesture}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.title}>Editar Perfil</Text>

      {/* Username (apenas leitura) */}
      {user?.username ? (
        <>
          <Text style={styles.label}>Utilizador</Text>
          <TextInput style={[styles.input, { backgroundColor: "#eee" }]} value={user.username} editable={false} />
        </>
      ) : null}

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={[styles.input, touched.email && errors.email ? styles.inputInvalid : null]}
        value={form.email}
        onChangeText={(v) => setField("email", v)}
        onBlur={() => setTouched((t) => ({ ...t, email: true }))}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      {touched.email && errors.email ? <Text style={styles.error}>{errors.email}</Text> : null}

      <Text style={styles.label}>Data de Nascimento</Text>
      <TextInput
        style={[styles.input, touched.birthDate && errors.birthDate ? styles.inputInvalid : null]}
        value={form.birthDate}
        onChangeText={(v) => setField("birthDate", v)}
        onBlur={() => setTouched((t) => ({ ...t, birthDate: true }))}
        placeholder="YYYY-MM-DD"
        maxLength={10}
      />
      {touched.birthDate && errors.birthDate ? <Text style={styles.error}>{errors.birthDate}</Text> : null}

      <Text style={styles.label}>Cartão de Cidadão</Text>
      <TextInput
        style={[styles.input, touched.citizenCard && errors.citizenCard ? styles.inputInvalid : null]}
        value={form.citizenCard}
        onChangeText={(v) => setField("citizenCard", v)}
        onBlur={() => setTouched((t) => ({ ...t, citizenCard: true }))}
      />
      {touched.citizenCard && errors.citizenCard ? <Text style={styles.error}>{errors.citizenCard}</Text> : null}

      <TouchableOpacity onPress={save} style={[styles.button, (errors.email||errors.birthDate||errors.citizenCard) ? styles.buttonDisabled : null]} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? "A guardar..." : "Guardar Alterações"}</Text>
      </TouchableOpacity>
    </ScrollView>
    </GestureDetector>
  );
}

export default function EditarPerfilScreen() {
  return <EditarPerfilScreenContent />;
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  label: { fontWeight: "600", marginTop: 8, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#f9f9f9",
  },
  inputInvalid: {
    borderColor: "#EF4444",
    backgroundColor: "#FEE2E2",
  },
  error: {
    color: "#EF4444",
    marginTop: 4,
    marginBottom: 8,
  },
  button: {
    backgroundColor: "#2563EB",
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
    marginTop: 20,
  },
  buttonDisabled: {
    opacity: 0.85,
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
