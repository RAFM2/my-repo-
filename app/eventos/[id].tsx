import React, { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from "react-native";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import { FontAwesome } from "@expo/vector-icons";
import { EVENTOS } from "../../data/eventos";
import { Event, getEvents, getImageUrl } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

type StaticEvento = {
  id: number;
  titulo: string;
  data: string;
  descricao: string;
  imagem: any;
  isPaid?: boolean;
  price?: number;
};

const { width } = Dimensions.get("window");

export default function EventoDetalhes() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [eventoApi, setEventoApi] = useState<Event | null>(null);
  const [error, setError] = useState<string | null>(null);

  const swipeGesture = Gesture.Pan()
    .activeOffsetX([10, Number.MAX_VALUE])
    .onEnd((event) => {
      if (event.translationX > 100 && event.velocityX > 0) {
        router.back();
      }
    });

  const fallbackEvento: StaticEvento | undefined = EVENTOS.find((e) => e.id === Number(id));

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const data = await getEvents();
        const found = data.events.find((e) => e.id === Number(id)) || null;
        if (mounted) {
          setEventoApi(found);
          setError(found ? null : "Evento não encontrado");
        }
      } catch (e: any) {
        if (mounted) setError(e?.message || "Erro ao carregar evento");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  const evento: Event | StaticEvento | undefined = eventoApi || fallbackEvento;

  if (!evento) {
    return (
      <View style={styles.center}>
        <Text style={{ fontSize: 20, fontWeight: "bold", color: "#444" }}>
          Evento não encontrado
        </Text>
      </View>
    );
  }

  if (loading && !eventoApi) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#004AAD" />
      </View>
    );
  }

  const remoteImage = eventoApi?.image_url ? getImageUrl(eventoApi.image_url) : null;
  const imageSource = remoteImage
    ? { uri: remoteImage }
    : fallbackEvento?.imagem || require("../../assets/images/imaculada.png");

  const isApiEvent = (ev: Event | StaticEvento): ev is Event => "title" in ev;

  const displayTitle = evento ? (isApiEvent(evento) ? evento.title : evento.titulo) : "";
  const displayDate = evento ? (isApiEvent(evento) ? evento.date : evento.data) : "";
  const rawDescription = evento
    ? isApiEvent(evento)
      ? evento.description || "Descrição indisponível."
      : evento.descricao
    : "Descrição indisponível.";

  const formattedBase = rawDescription
    .replace(/\r\n/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/Programa:\s*/i, "Programa:\n")
    .replace(/Atividades(?:\s+adicionais)?:\s*/i, "Atividades adicionais:\n");

  const parts = formattedBase
    .split(";")
    .map((p) => p.trim())
    .filter(Boolean);

  const displayDescription = parts.length > 1
    ? parts.map((p, idx) => (idx === 0 ? p : `• ${p}`)).join("\n")
    : formattedBase;

  // Verificar se o evento é pago
  const eventIsPaid = isApiEvent(evento) ? evento.isPaid : (evento as any)?.isPaid;
  const eventPrice = isApiEvent(evento) ? evento.price : (evento as any)?.price;

  const handlePagar = () => {
    if (!user) {
      Alert.alert("Acesso negado", "Por favor, inicie sessão para pagar o evento.");
      router.push("/auth/login");
      return;
    }
    Alert.alert("Pagamento", `Será redirecionado para pagar €${eventPrice}`);
    router.push(`/eventos/pagar_evento?id=${id}&price=${eventPrice}`);
  };

  const handleReservar = () => {
    if (!user) {
      Alert.alert("Acesso negado", "Por favor, inicie sessão para reservar o evento.");
      router.push("/auth/login");
      return;
    }
    Alert.alert("Reserva", "A sua reserva será confirmada!");
    router.push(`/eventos/reservar_evento?id=${id}`);
  };

  return (
    <GestureDetector gesture={swipeGesture}>
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
      {/* TÍTULO */}
      <Text style={styles.title}>{displayTitle}</Text>
      <Text style={styles.date}>{displayDate}</Text>

      {/* CARTAZ */}
      <Image source={imageSource} style={styles.image} resizeMode="contain" />

      {/* DESCRIÇÃO CURTA */}
      <Text style={styles.description}>{displayDescription}</Text>

      {/* BOTÕES DE AÇÃO */}
      <View style={styles.actionButtons}>
        {eventIsPaid ? (
          <TouchableOpacity 
            style={[styles.button, styles.buttonPay]}
            onPress={handlePagar}
          >
            <FontAwesome name="credit-card" size={18} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.buttonText}>Pagar o Evento (€{eventPrice})</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={[styles.button, styles.buttonReserve]}
            onPress={handleReservar}
          >
            <FontAwesome name="calendar-check-o" size={18} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.buttonText}>Adicionar Reserva</Text>
          </TouchableOpacity>
        )}
      </View>

    </ScrollView>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#004AAD",
    textAlign: "center",
    marginBottom: 4,
  },

  date: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
  },

  image: {
    width: width * 0.8,
    height: 350,
    // resizeMode moved to Image prop for compatibility
    alignSelf: "center",
    marginBottom: 20,
  },

  description: {
    fontSize: 16,
    color: "#333",
    textAlign: "center",
    marginBottom: 25,
  },

  extraTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#004AAD",
    textAlign: "left",
  },

  extraText: {
    fontSize: 15,
    color: "#444",
    lineHeight: 22,
    marginBottom: 30,
  },

  bold: {
    fontWeight: "bold",
    color: "#000",
  },

  actionButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
    paddingHorizontal: 0,
  },

  button: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  buttonPay: {
    backgroundColor: "#D4A574",
  },

  buttonReserve: {
    backgroundColor: "#4CAF50",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },

  /* ====== ESTILOS DO BOTÃO VOLTAR ====== */
});

