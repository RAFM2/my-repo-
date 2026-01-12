import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import Icon from "react-native-vector-icons/FontAwesome";
import { useAuth } from "../../context/AuthContext";

const LogoutScreenContent = () => {
  const router = useRouter();
  const { signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    router.replace("/");
  };

  return (
    <View style={styles.container}>
      <Icon name="sign-out" size={50} color="#fff" style={styles.iconTop} />

      <Text style={styles.message}>Você deseja realmente sair?</Text>

      <View style={styles.buttonContainer}>

        {/* CANCELAR → ir para home */}
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => router.replace("/")}
        >
          <Text style={styles.buttonText}>Cancelar</Text>
        </TouchableOpacity>

        {/* SAIR → limpar sessão e ir para home */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Icon name="sign-out" size={20} color="#fff" style={styles.icon} />
          <Text style={styles.buttonText}>Sair</Text>
        </TouchableOpacity>

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#004680",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  message: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: "row",
  },
  cancelButton: {
    backgroundColor: "#888",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginRight: 10,
  },
  logoutButton: {
    backgroundColor: "#D9534F",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 5,
    flexDirection: "row",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  icon: {
    marginRight: 10,
  },
  iconTop: {
    marginBottom: 20,
  },
});

export default function LogoutScreen() {
  return <LogoutScreenContent />;
}
