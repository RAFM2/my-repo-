import React from "react";
import { View, Text, TouchableOpacity, TextInput, Image, StyleSheet } from "react-native";
import { createStackNavigator, StackNavigationProp } from "@react-navigation/stack";

// Tipos para navegação
type RootStackParamList = {
  Home: undefined;
  ReservarEvento: undefined;
};

// Dica de props para a tela Home
type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, "Home">;
type HomeProps = {
  navigation: HomeScreenNavigationProp;
};

// Página de Reservar Evento
function ReservarEvento() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reservar Evento</Text>
      <Text>Detalhes do evento para reservar...</Text>
    </View>
  );
}

// Página principal
function Home({ navigation }: HomeProps) {
  const events = ["Jantar convívio", "Almoço caridade", "Jantar amigável"];
  return (
    <View style={styles.container}>
      <Image source={{ uri: "https://your-logo-url.com/logo.png" }} style={styles.logo} />
      <Text style={styles.title}>Reservar Evento</Text>
      {events.map((event, index) => (
        <View key={index} style={styles.eventContainer}>
          <TextInput style={styles.input} value={event} editable={false} />
          <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("ReservarEvento")}>
            <Text style={styles.buttonText}>Ver</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
}

// Navegação
const Stack = createStackNavigator<RootStackParamList>();

export default function Main() {
  return (
    // @ts-ignore - React Navigation version compatibility
    <Stack.Navigator initialRouteName="Home">
      <Stack.Screen name="Home" component={Home} options={{ title: "Página Inicial" }} />
      <Stack.Screen name="ReservarEvento" component={ReservarEvento} options={{ title: "Detalhes do Evento" }} />
    </Stack.Navigator>
  );
}

// Estilos
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 20,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  eventContainer: {
    flexDirection: "row",
    marginBottom: 20,
    alignItems: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    width: 200,
    borderRadius: 5,
    backgroundColor: "#f2f2f2",
  },
  button: {
    backgroundColor: "#007bff",
    padding: 10,
    marginLeft: 10,
    borderRadius: 5,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
