import React from "react";
import { View, Text, TouchableOpacity, TextInput, Image, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

// Página de Reservar Evento
function ReservarEvento() {
  return (
    <View style={estilos.container}>
      <Text style={estilos.titulo}>Reservar Evento</Text>
      <Text>Detalhes do evento para reservar...</Text>
    </View>
  );
}

// Página principal (Home)
function Home({ navigation }) {
  const eventos = ["Jantar convívio", "Almoço caridade", "Jantar amigável"];

  return (
    <View style={estilos.container}>
      <Image source={{ uri: 'https://your-logo-url.com/logo.png' }} style={estilos.logo} />
      <Text style={estilos.titulo}>Reservar Evento</Text>
      {eventos.map((evento, index) => (
        <View key={index} style={estilos.containerEvento}>
          <TextInput style={estilos.input} value={evento} editable={false} />
          <TouchableOpacity
            style={estilos.botao}
            onPress={() => navigation.navigate('ReservarEvento')}
          >
            <Text style={estilos.textoBotao}>Ver</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
}

// Navegação
const Stack = createStackNavigator();

export default function ListaEventosApp() {
  return (
    <NavigationContainer>
      {/* @ts-ignore - React Navigation version compatibility */}
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={Home} options={{ headerShown: false }} />
        <Stack.Screen name="ReservarEvento" component={ReservarEvento} options={{ title: 'Reservar' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center", // Corrigido de 'raw' para 'center'
    backgroundColor: "#fff",
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 10,
  },
  titulo: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
  },
  containerEvento: {
    flexDirection: "row",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    width: 280,
    borderRadius: 5,
    backgroundColor: "#f2f2f2",
  },
  botao: {
    backgroundColor: "#00ff00",
    padding: 10,
    marginLeft: 10,
    borderRadius: 5,
  },
  textoBotao: {
    color: "#fff",
    fontWeight: "bold",
  },
});
