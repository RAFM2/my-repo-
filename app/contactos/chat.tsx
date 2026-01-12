import React, { useCallback, useState } from "react";
import {View,Text,TextInput,TouchableOpacity,FlatList,StyleSheet,ScrollView,ActivityIndicator,} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import { useAuth } from "../../context/AuthContext";
import { createMessage, getMessages, ChatMessage } from "../../services/api";

interface Message {
  id: string;
  text: string;
  sender: "user" | "admin";
}

const QUICK_REPLIES = [
  "Quero criar conta",
  "Quero pagar cotas",
  "Quero aderir como sócio",
  "Quero saber eventos",
  "Tenho outra dúvida",
];

const WELCOME_MESSAGES: Message[] = [
  {
    id: "welcome-1",
    text: "Olá! Sou o assistente da aplicação Amigos de Guide. Em que posso ajudar?",
    sender: "admin",
  },
  {
    id: "welcome-2",
    text: "Sugestões rápidas: criar conta, pagar cotas, aderir como sócio ou saber eventos.",
    sender: "admin",
  },
];

const ChatAppContent: React.FC = () => {
  const router = useRouter();
  const { token } = useAuth();
  const [messages, setMessages] = useState<Message[]>(WELCOME_MESSAGES);
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [sending, setSending] = useState<boolean>(false);

  const swipeGesture = Gesture.Pan()
    .activeOffsetX([10, Number.MAX_VALUE])
    .onEnd((event) => {
      if (event.translationX > 100 && event.velocityX > 0) {
        router.back();
      }
    });

  const mapFromApi = (items: ChatMessage[]): Message[] =>
    items.map((m) => ({ id: String(m.id), text: m.text, sender: m.sender }));

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setMessages(WELCOME_MESSAGES);

      if (token) {
        setLoading(true);
        (async () => {
          try {
            const res = await getMessages(token);
            if (!active) return;
            setMessages([...WELCOME_MESSAGES, ...mapFromApi(res.items)]);
          } catch (err) {
            console.log(err);
          } finally {
            if (active) setLoading(false);
          }
        })();
      } else {
        setLoading(false);
      }

      return () => {
        active = false;
      };
    }, [token])
  );

  const handleSend = async (textToSend?: string) => {
    const value = (textToSend ?? input).trim();
    if (!value) return;
    if (!token) {
      router.replace("/auth/login");
      return;
    }

    setSending(true);
    try {
      const res = await createMessage(token, value);
      const mapped = mapFromApi(res.items);
      setMessages((prev) => [...prev, ...mapped]);
      setInput("");
    } catch (err) {
      console.log(err);
    } finally {
      setSending(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View
      style={[
        styles.messageBubble,
        item.sender === "user" ? styles.userBubble : styles.adminBubble,
      ]}
    >
      <Text style={styles.messageText}>{item.text}</Text>
    </View>
  );

  return (
    <GestureDetector gesture={swipeGesture}>
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Botão de voltar */}
        <TouchableOpacity
          onPress={() => router.replace("/")}
          style={styles.backButton}
        >
          <FontAwesome name="arrow-left" size={24} color="black" />
        </TouchableOpacity>

        {!token && (
          <View style={styles.noticeBox}>
            <Text style={styles.noticeTitle}>Inicie sessão para guardar a conversa</Text>
            <Text style={styles.noticeText}>Assim o histórico fica ligado à sua conta.</Text>
          </View>
        )}

        {/* Lista de mensagens */}
        {loading ? (
          <ActivityIndicator style={styles.loading} color="#007bff" />
        ) : (
          <FlatList
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            contentContainerStyle={styles.chatContainer}
          />
        )}

        {/* Sugestões rápidas */}
        <View style={styles.quickRepliesContainer}>
          <Text style={styles.quickTitle}>Sugestões rápidas</Text>
          <View style={styles.quickRow}>
            {QUICK_REPLIES.map((label) => (
              <TouchableOpacity key={label} style={styles.quickButton} onPress={() => handleSend(label)}>
                <Text style={styles.quickButtonText}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Campo de entrada */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Apresente aqui as suas dúvidas..."
          value={input}
          onChangeText={setInput}
        />
        <TouchableOpacity style={styles.sendButton} onPress={() => handleSend()} disabled={sending}>
          <Text style={styles.sendButtonText}>{sending ? "A enviar..." : "Enviar"}</Text>
        </TouchableOpacity>
      </View>
    </View>
    </GestureDetector>
  );
};

// Estilos
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f0f0",
    paddingTop: 40,
  },
  backButton: {
    position: "absolute",
    top: 20,
    left: 20,
    padding: 10,
    zIndex: 10,
  },
  chatContainer: {
    padding: 10,
    marginTop: 50,
    paddingBottom: 80,
  },
  noticeBox: {
    marginTop: 60,
    marginHorizontal: 12,
    padding: 12,
    backgroundColor: "#fff4e5",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ffd9a0",
  },
  noticeTitle: {
    fontWeight: "bold",
    color: "#8a5b00",
    marginBottom: 4,
  },
  noticeText: { color: "#8a5b00" },
  loading: { marginTop: 40 },
  quickRepliesContainer: {
    paddingHorizontal: 10,
    paddingBottom: 20,
  },
  quickTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#333",
  },
  quickRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  quickButton: {
    backgroundColor: "#e8f0fe",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#c5d7ff",
  },
  quickButtonText: {
    color: "#1a73e8",
    fontWeight: "600",
  },
  messageBubble: {
    marginVertical: 5,
    padding: 10,
    borderRadius: 10,
    maxWidth: "80%",
  },
  userBubble: {
    backgroundColor: "#d1e7dd",
    alignSelf: "flex-end",
  },
  adminBubble: {
    backgroundColor: "#f8d7da",
    alignSelf: "flex-start",
  },
  messageText: {
    fontSize: 16,
  },
  inputContainer: {
    flexDirection: "row",
    padding: 10,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#ccc",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 10,
    marginRight: 10,
    fontSize: 16,
  },
  sendButton: {
    backgroundColor: "#007bff",
    borderRadius: 10,
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});

// Wrapper component
const ChatApp: React.FC = () => {
  return <ChatAppContent />;
};

export default ChatApp;
