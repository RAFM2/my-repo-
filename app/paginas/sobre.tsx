import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  GestureResponderEvent,
} from "react-native";
// @ts-ignore
import { useRouter } from "expo-router";
// @ts-ignore
import { FontAwesome } from "@expo/vector-icons";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import { useAuth } from "../../context/AuthContext";
// @ts-ignore
import * as ImagePicker from "expo-image-picker";

interface PageContent {
  mainTitle: string;
  introText: string;
  valuesList: string[];
  descriptionText: string;
  closingText: string;
  aboutTitle: string;
  aboutText: string;
  galleryTitle: string;
  galleryDescription: string;
}

export default function SobreAssociacao() {
  const router = useRouter();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);

  // Conteúdo editável
  const [content, setContent] = useState<PageContent>({
    mainTitle: "A Associação Amigos de Guide",
    introText: "A Associação Amigos de Guide é um grupo vibrante e acolhedor que valoriza:",
    valuesList: [
      "Convívio entre as pessoas",
      "Eventos significativos",
      "Ambiente acolhedor",
      "Conexão na comunidade",
    ],
    descriptionText:
      "A Associação Amigos de Guide é mais do que uma simples reunião de entusiastas; somos um elo, uma comunidade que encontra alegria e inspiração nas experiências ao ar livre.",
    closingText: "Juntos somos uma família!",
    aboutTitle: "Quem Somos",
    aboutText:
      "A Associação Amigos de Guide valoriza a união e a partilha. Trabalhamos para criar um ambiente onde todos se sintam conectados e motivados a contribuir para o progresso da nossa terra.",
    galleryTitle: "Momentos da Associação",
    galleryDescription:
      "Alguns dos momentos que marcaram a nossa história — das fogueiras às noites de convívio, do bar aos jogos de cartas.",
  });

  // Imagens (em produção, viriam do backend)
  const [mainImage, setMainImage] = useState(require("../../assets/images/amigos.jpg"));
  const [secondImage, setSecondImage] = useState(require("../../assets/images/amigosguide.jpg"));
  const [heroImage, setHeroImage] = useState(require("../../assets/images/image.png"));

  const galleryImages = [
    require("../../assets/images/fogueira-tradicional.png"),
    require("../../assets/images/jantar-convivio.png"),
    require("../../assets/images/bar-associacao.png"),
    require("../../assets/images/cartas-convivio.png"),
  ];

  const handleSave = async () => {
    setLoading(true);
    try {
      // Aqui você salvaria no backend via API
      await new Promise<void>((resolve) => setTimeout(resolve, 1000));
      Alert.alert("Sucesso", "Conteúdo atualizado com sucesso!");
      setEditMode(false);
    } catch (error) {
      Alert.alert("Erro", "Falha ao salvar o conteúdo.");
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async (imageType: "main" | "second" | "hero") => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      // Em produção, fazer upload para o servidor
      Alert.alert("Imagem selecionada", "Em produção, a imagem seria enviada ao servidor.");
      // Exemplo: setMainImage({ uri: result.assets[0].uri });
    }
  };

  const updateValue = (index: number, newValue: string) => {
    const newList = [...content.valuesList];
    newList[index] = newValue;
    setContent({ ...content, valuesList: newList });
  };

  // Gesto de swipe para voltar
  const swipeGesture = Gesture.Pan()
    .activeOffsetX([10, Number.MAX_VALUE])
    .onEnd((event) => {
      if (event.translationX > 100 && event.velocityX > 0) {
        router.back();
      }
    });

  return (
    <GestureDetector gesture={swipeGesture}>
    <ScrollView 
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 80 }}
      scrollEnabled={true}
      nestedScrollEnabled={true}
    >
      {/* Cabeçalho com botões */}
      <View style={styles.header}>
        {isAdmin && (
          <TouchableOpacity
            style={[styles.editButton, editMode && styles.editButtonActive]}
            onPress={() => setEditMode(!editMode)}
          >
            <FontAwesome name={editMode ? "times" : "edit"} size={20} color="#fff" />
            <Text style={styles.editButtonText}>{editMode ? "Cancelar" : "Editar"}</Text>
          </TouchableOpacity>
        )}
        
        {!isAdmin && (
          <Text style={styles.swipeHint}>⬅️ Deslize para voltar</Text>
        )}
      </View>

      {/* Logo */}
      <View style={styles.logoContainer}>
        <Image
          source={require("../../assets/images/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* Título Principal */}
      {editMode ? (
        <TextInput
          style={[styles.title, styles.input]}
          value={content.mainTitle}
          onChangeText={(text) => setContent({ ...content, mainTitle: text })}
          multiline
        />
      ) : (
        <Text style={styles.title}>{content.mainTitle}</Text>
      )}

      {/* Imagem Principal */}
      <View style={styles.imageContainer}>
        <Image source={mainImage} style={styles.mainImage} resizeMode="cover" />
        {editMode && (
          <TouchableOpacity
            style={styles.imageEditButton}
            onPress={() => pickImage("main")}
          >
            <FontAwesome name="camera" size={20} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {/* Texto de Introdução */}
      <View style={styles.textContainer}>
        {editMode ? (
          <TextInput
            style={[styles.paragraph, styles.input]}
            value={content.introText}
            onChangeText={(text) => setContent({ ...content, introText: text })}
            multiline
          />
        ) : (
          <Text style={styles.paragraph}>{content.introText}</Text>
        )}

        {/* Lista de Valores */}
        {content.valuesList.map((item, index) => (
          <View key={index}>
            {editMode ? (
              <TextInput
                style={[styles.listItem, styles.input]}
                value={item}
                onChangeText={(text) => updateValue(index, text)}
              />
            ) : (
              <Text style={styles.listItem}>• {item}</Text>
            )}
          </View>
        ))}
        
        {/* Botão para adicionar nova linha na lista */}
        {editMode && (
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => {
              const newList = [...content.valuesList, "Nova informação"];
              setContent({ ...content, valuesList: newList });
            }}
          >
            <FontAwesome name="plus" size={18} color="#fff" />
            <Text style={styles.addButtonText}>Adicionar linha</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Separador */}
      <View style={styles.separator} />

      {/* Texto Descritivo */}
      <View style={styles.textContainer}>
        {editMode ? (
          <>
            <TextInput
              style={[styles.paragraph, styles.input]}
              value={content.descriptionText}
              onChangeText={(text) => setContent({ ...content, descriptionText: text })}
              multiline
            />
            <TextInput
              style={[styles.paragraph, styles.input]}
              value={content.closingText}
              onChangeText={(text) => setContent({ ...content, closingText: text })}
              multiline
            />
          </>
        ) : (
          <>
            <Text style={styles.paragraph}>{content.descriptionText}</Text>
            <Text style={styles.paragraph}>{content.closingText}</Text>
          </>
        )}
      </View>

      {/* Imagem Inferior */}
      <View style={styles.imageContainer}>
        <Image source={secondImage} style={styles.mainImage} resizeMode="cover" />
        {editMode && (
          <TouchableOpacity
            style={styles.imageEditButton}
            onPress={() => pickImage("second")}
          >
            <FontAwesome name="camera" size={20} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {/* Separador */}
      <View style={styles.separator} />

      {/* Seção "Quem Somos" */}
      <View style={styles.textContainer}>
        {editMode ? (
          <TextInput
            style={[styles.subtitle, styles.input]}
            value={content.aboutTitle}
            onChangeText={(text) => setContent({ ...content, aboutTitle: text })}
          />
        ) : (
          <Text style={styles.subtitle}>{content.aboutTitle}</Text>
        )}

        <View style={styles.dividerSmall} />

        {editMode ? (
          <TextInput
            style={[styles.paragraph, styles.input]}
            value={content.aboutText}
            onChangeText={(text) => setContent({ ...content, aboutText: text })}
            multiline
          />
        ) : (
          <Text style={styles.paragraph}>{content.aboutText}</Text>
        )}
      </View>

      {/* Imagem Hero */}
      <View style={styles.imageContainer}>
        <Image source={heroImage} style={styles.heroImage} resizeMode="cover" />
        {editMode && (
          <TouchableOpacity
            style={styles.imageEditButton}
            onPress={() => pickImage("hero")}
          >
            <FontAwesome name="camera" size={20} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {/* Galeria */}
      <View style={styles.textContainer}>
        {editMode ? (
          <>
            <TextInput
              style={[styles.subtitle, styles.input]}
              value={content.galleryTitle}
              onChangeText={(text) => setContent({ ...content, galleryTitle: text })}
            />
            <View style={styles.dividerSmall} />
            <TextInput
              style={[styles.paragraph, styles.input]}
              value={content.galleryDescription}
              onChangeText={(text) =>
                setContent({ ...content, galleryDescription: text })
              }
              multiline
            />
          </>
        ) : (
          <>
            <Text style={styles.subtitle}>{content.galleryTitle}</Text>
            <View style={styles.dividerSmall} />
            <Text style={styles.paragraph}>{content.galleryDescription}</Text>
          </>
        )}
      </View>

      {/* Galeria 2x2 */}
      <View style={styles.galleryGrid}>
        {galleryImages.map((img, index) => (
          <View key={index} style={styles.galleryImageContainer}>
            <Image source={img} style={styles.galleryImage} resizeMode="cover" />
            {editMode && (
              <TouchableOpacity
                style={styles.galleryEditButton}
                onPress={() =>
                  Alert.alert("Editar", `Editar imagem ${index + 1} da galeria`)
                }
              >
                <FontAwesome name="camera" size={16} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        ))}
      </View>

      {/* Botão Salvar (apenas em modo edição) */}
      {editMode && (
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <FontAwesome name="save" size={20} color="#fff" />
              <Text style={styles.saveButtonText}>Salvar Alterações</Text>
            </>
          )}
        </TouchableOpacity>
      )}
    </ScrollView>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
    minHeight: "100%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 10,
  },
  swipeHint: {
    fontSize: 12,
    color: "#666",
    fontStyle: "italic",
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#004AAD",
    borderRadius: 8,
    elevation: 2,
  },
  editButtonActive: {
    backgroundColor: "#dc3545",
  },
  editButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  logoContainer: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 20,
  },
  logo: {
    width: 120,
    height: 120,
  },
  imageContainer: {
    alignItems: "center",
    marginVertical: 15,
    position: "relative",
  },
  mainImage: {
    width: "90%",
    height: 220,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#ddd",
  },
  heroImage: {
    width: "90%",
    height: 200,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#ddd",
  },
  imageEditButton: {
    position: "absolute",
    bottom: 10,
    right: "8%",
    backgroundColor: "rgba(0, 74, 173, 0.9)",
    padding: 12,
    borderRadius: 30,
    elevation: 4,
  },
  textContainer: {
    paddingHorizontal: 25,
    marginVertical: 15,
  },
  title: {
    fontSize: 24,
    textAlign: "center",
    marginBottom: 15,
    marginHorizontal: 20,
    color: "#003366",
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#003366",
    marginBottom: 10,
    textAlign: "center",
  },
  paragraph: {
    fontSize: 16,
    lineHeight: 24,
    color: "#333",
    textAlign: "justify",
    marginBottom: 15,
  },
  listItem: {
    fontSize: 18,
    lineHeight: 28,
    color: "#333",
    marginBottom: 8,
  },
  separator: {
    height: 2,
    backgroundColor: "#ddd",
    marginHorizontal: 40,
    marginVertical: 20,
  },
  dividerSmall: {
    height: 3,
    width: 60,
    backgroundColor: "#004AAD",
    alignSelf: "center",
    marginBottom: 15,
  },
  galleryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginTop: 15,
  },
  galleryImageContainer: {
    width: "48%",
    marginBottom: 15,
    position: "relative",
  },
  galleryImage: {
    width: "100%",
    height: 140,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  galleryEditButton: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: "rgba(0, 74, 173, 0.9)",
    padding: 8,
    borderRadius: 20,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#004AAD",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#0056b3",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 10,
    alignSelf: "center",
  },
  addButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#28a745",
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 15,
    borderRadius: 10,
    elevation: 3,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
