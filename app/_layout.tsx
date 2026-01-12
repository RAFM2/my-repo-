import React, { useEffect, useState } from "react";
import { View, StyleSheet, ActivityIndicator, Text } from "react-native";
import { Slot, usePathname } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Provider as PaperProvider } from 'react-native-paper';
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import "react-native-reanimated";
import useColorScheme from "../hooks/useColorScheme";

// componentes
import MenuButton from "../components/MenuButton";
import SideMenu from "../components/SideMenu";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { Toast } from "../components/Toast";
import { AuthProvider, useAuth } from "../context/AuthContext";

SplashScreen.preventAutoHideAsync();

// Layout interno que usa AuthContext
function InnerLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user } = useAuth();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // páginas onde NÃO queremos mostrar menu
  const hideOn = ["/auth/login", "/auth/registar", "/recibo/imprimir"];
  const hideMenu = hideOn.some((p) => pathname.startsWith(p));

  return (
    <View style={styles.container}>
      <Slot />

      {/* MENUS: só mostrar quando o utilizador está autenticado */}
      {user && !hideMenu && <MenuButton onPress={() => setMenuOpen(true)} />}
      {user && !hideMenu && (
        <SideMenu visible={menuOpen} onClose={() => setMenuOpen(false)} />
      )}
    </View>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PaperProvider>
          <AuthProvider>
            <ErrorBoundary>
              <InnerLayout />
              <Toast />
              <StatusBar style="auto" />
            </ErrorBoundary>
          </AuthProvider>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
});
