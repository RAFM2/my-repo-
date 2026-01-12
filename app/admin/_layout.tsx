import React, { useState, useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { Stack, usePathname } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import MenuButton from "../../components/MenuButton";
import SideMenu from "../../components/SideMenu";

export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user } = useAuth();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Fechar menu quando mudar de página
  const hideOn = ["/auth/login", "/auth/registar"];
  const hideMenu = hideOn.some((p) => pathname.startsWith(p));

  return (
    <View style={styles.container}>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      />

      {/* Menu lateral */}
      {user && !hideMenu && <MenuButton onPress={() => setMenuOpen(true)} />}
      {user && !hideMenu && (
        <SideMenu visible={menuOpen} onClose={() => setMenuOpen(false)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
