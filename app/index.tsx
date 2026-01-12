import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  TouchableOpacity,
  Animated,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth, useIsAdmin } from "../context/AuthContext";
import { getEvents, deleteEvent, createEvent, Event, getImageUrl } from "../services/api";
import * as ImagePicker from "expo-image-picker";

const { width } = Dimensions.get("window");

// Hero images locais (sempre visíveis)
const HERO_IMAGES = [
  require("../assets/images/imaculada.png"),
  require("../assets/images/noite-fados.png"),
  require("../assets/images/pascoa.png"),
  require("../assets/images/carnaval.png"),
  require("../assets/images/natal.png"),
  require("../assets/images/vintecinco-abril.png"),
];

// Componente wrapper que renderiza o conteúdo apenas
function IndexPageWrapper() {
  return <IndexPageContent />;
}

function IndexPageContent() {
  const router = useRouter();
  const { user, token, loading } = useAuth();
  const isAdmin = useIsAdmin();

  const [heroIndex, setHeroIndex] = useState(0);
  const [events, setEvents] = useState<Event[]>([]); // eventos do backend
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newDate, setNewDate] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // Animação fade
  const animateFade = (cb: () => void) => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => {
      cb();
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    });
  };

  const nextImage = () => animateFade(() => setHeroIndex((i) => (i + 1) % HERO_IMAGES.length));
  const prevImage = () =>
    animateFade(() => setHeroIndex((i) => (i === 0 ? HERO_IMAGES.length - 1 : i - 1)));

  // Auto-slide
  useEffect(() => {
    const interval = setInterval(nextImage, 4000);
    return () => clearInterval(interval);
  }, []);

  // Carregar eventos do backend
  useEffect(() => {
    async function fetchEvents() {
      try {
        const data = await getEvents();
        setEvents(data.events); // espera [{id, title, description, date, image_url}, ...]
      } catch (err) {
        console.log("Erro ao carregar eventos", err);
      }
    }
    fetchEvents();
  }, []);

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permissão", "Permissão para aceder à galeria é necessária.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ base64: true, quality: 0.7 });
    if (!result.canceled && result.assets && result.assets[0]) {
      const asset = result.assets[0];
      setImagePreview(asset.uri || null);
      setImageBase64(asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : null);
    }
  };

  const handleCreateEvent = async () => {
    if (!token) return;
    if (!newTitle.trim()) {
      Alert.alert("Faltam dados", "Título é obrigatório");
      return;
    }
    try {
      setCreating(true);
      const res = await createEvent(token, {
        title: newTitle.trim(),
        description: newDescription.trim(),
        date: newDate.trim() || undefined,
        imageBase64: imageBase64 || undefined,
      });
      setEvents((prev) => [res.event, ...prev]);
      setNewTitle("");
      setNewDescription("");
      setNewDate("");
      setImagePreview(null);
      setImageBase64(null);
    } catch (err: any) {
      Alert.alert("Erro", err?.message || "Erro ao criar evento");
    } finally {
      setCreating(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      {/* Loading State */}
      {loading && (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={{ marginTop: 10 }}>A carregar...</Text>
        </View>
      )}
      
      {!loading && (
        <>
      {/* HERO */}
      <View style={styles.heroContainer}>
        <Animated.Image source={HERO_IMAGES[heroIndex]} style={[styles.heroImage, { opacity: fadeAnim }]} />
        <View style={styles.heroOverlay} />
        <View style={styles.heroContent}>
          <Text style={styles.heroTitle}>Amigos de Guide</Text>
          <Text style={styles.heroSubtitle}>Fortalecemos Laços • Construímos Memórias</Text>
        </View>

        <TouchableOpacity style={styles.arrowLeft} onPress={prevImage}>
          <Text style={styles.arrowText}>‹</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.arrowRight} onPress={nextImage}>
          <Text style={styles.arrowText}>›</Text>
        </TouchableOpacity>
      </View>

      {/* BOTÕES: só aparecem se o usuário não estiver logado */}
      {!user && (
        <View style={styles.buttonsRow}>
          <TouchableOpacity style={styles.primaryButton} onPress={() => router.push("/auth/login")}>
            <Text style={styles.primaryButtonText}>Entrar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => router.push("/auth/registar")}>
            <Text style={styles.secondaryButtonText}>Criar conta</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* BOTÃO SOBRE A ASSOCIAÇÃO - visível para todos */}
      <TouchableOpacity 
        style={styles.aboutButton} 
        onPress={() => router.push("/paginas/sobre")}
      >
        <Text style={styles.aboutButtonText}>Sobre a Associação</Text>
      </TouchableOpacity>

      {/* ADMIN: criar evento */}
      {isAdmin && (
        <View style={styles.adminBox}>
          <Text style={styles.sectionTitle}>Criar evento</Text>
          <TextInput
            style={styles.input}
            placeholder="Título"
            value={newTitle}
            onChangeText={setNewTitle}
          />
          <TextInput
            style={[styles.input, { height: 80 }]}
            placeholder="Descrição"
            value={newDescription}
            onChangeText={setNewDescription}
            multiline
          />
          <TextInput
            style={styles.input}
            placeholder="Data (texto)"
            value={newDate}
            onChangeText={setNewDate}
          />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <TouchableOpacity style={styles.secondaryButton} onPress={pickImage}>
              <Text style={styles.secondaryButtonText}>Escolher imagem</Text>
            </TouchableOpacity>
            {imagePreview && <Text style={{ color: "#004AAD" }}>Imagem selecionada</Text>}
          </View>
          <TouchableOpacity style={[styles.primaryButton, { marginTop: 12 }]} onPress={handleCreateEvent} disabled={creating}>
            {creating ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Publicar evento</Text>}
          </TouchableOpacity>
        </View>
      )}

      {/* EVENTOS */}
      <Text style={styles.sectionTitle}>Próximos Eventos</Text>
      {events.map((evento) => (
        <View key={evento.id} style={styles.card}>
          <Image
            source={getImageUrl(evento.image_url) ? { uri: getImageUrl(evento.image_url)! } : HERO_IMAGES[0]}
            style={styles.cardImage}
            resizeMode="cover"
          />
          <View style={styles.cardInfo}>
            <Text style={styles.cardTitle}>{evento.title}</Text>
            <Text style={styles.cardDate}>{evento.date}</Text>
            <Text style={styles.cardDescription}>{evento.description}</Text>

            <TouchableOpacity
              style={styles.infoButton}
              onPress={() => router.push({ pathname: "/eventos/[id]", params: { id: String(evento.id) } })}
            >
              <Text style={styles.infoButtonText}>Mais Informações</Text>
            </TouchableOpacity>

            {/* BOTÃO ADMIN: deletar evento */}
            {isAdmin && (
              <TouchableOpacity
                style={[styles.infoButton, { marginTop: 6, borderColor: "red" }]}
                onPress={async () => {
                  try {
                    if (!token) return; // segurança extra
                    await deleteEvent(token, evento.id);
                    setEvents(events.filter((e) => e.id !== evento.id));
                  } catch (err) {
                    console.log(err);
                  }
                }}
              >
                <Text style={[styles.infoButtonText, { color: "red" }]}>Eliminar Evento</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      ))}

      <View style={{ height: 40 }} />
        </>
      )}
    </ScrollView>
  );
}

// Estilos
const styles = StyleSheet.create({
  screen: { backgroundColor: "#fff" },
  container: { paddingBottom: 20, alignItems: "center" },
  heroContainer: { width: "100%", height: 260, justifyContent: "center", alignItems: "center", position: "relative", borderRadius: 20, overflow: "hidden", marginBottom: 20 },
  heroImage: { width: "100%", height: "100%", position: "absolute" },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.35)" },
  heroContent: { position: "absolute", alignItems: "center", zIndex: 2 },
  heroTitle: { fontSize: 28, fontWeight: "bold", color: "#fff" },
  heroSubtitle: { fontSize: 14, color: "#fff", marginTop: 4 },
  arrowLeft: { position: "absolute", left: 15, top: "50%", transform: [{ translateY: -20 }] },
  arrowRight: { position: "absolute", right: 15, top: "50%", transform: [{ translateY: -20 }] },
  arrowText: { fontSize: 38, color: "#fff", fontWeight: "bold" },
  buttonsRow: { flexDirection: "row", gap: 12, marginBottom: 12 },
  primaryButton: { backgroundColor: "#004AAD", paddingVertical: 10, paddingHorizontal: 25, borderRadius: 20 },
  primaryButtonText: { color: "#fff", fontWeight: "bold" },
  secondaryButton: { borderWidth: 2, borderColor: "#004AAD", paddingVertical: 10, paddingHorizontal: 20, borderRadius: 20 },
  secondaryButtonText: { color: "#004AAD", fontWeight: "bold" },
  aboutButton: { 
    backgroundColor: "#28a745", 
    paddingVertical: 12, 
    paddingHorizontal: 30, 
    borderRadius: 20, 
    marginBottom: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  aboutButtonText: { 
    color: "#fff", 
    fontWeight: "bold", 
    fontSize: 16 
  },
  input: { width: "100%", borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 10, marginBottom: 10 },
  adminBox: { width: width * 0.9, backgroundColor: "#eef3fb", borderRadius: 14, padding: 14, marginBottom: 16 },
  sectionTitle: { fontSize: 22, fontWeight: "bold", marginVertical: 15, color: "#004AAD" },
  card: { width: width * 0.9, backgroundColor: "#f7f9fc", borderRadius: 14, marginBottom: 16, overflow: "hidden" },
  cardImage: { width: "100%", height: 200, borderTopLeftRadius: 14, borderTopRightRadius: 14 },
  cardInfo: { padding: 12 },
  cardTitle: { fontSize: 18, fontWeight: "bold", color: "#333" },
  cardDate: { color: "#004AAD", marginBottom: 6 },
  cardDescription: { color: "#555" },
  infoButton: { marginTop: 10, borderWidth: 2, borderColor: "#004AAD", padding: 6, borderRadius: 8, alignSelf: "flex-start" },
  infoButtonText: { color: "#004AAD", fontWeight: "bold" },
});

export default function IndexPage() {
  return <IndexPageWrapper />;
}
