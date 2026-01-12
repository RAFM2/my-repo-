// components/MenuButton.tsx
import React from "react";
import { Pressable, StyleSheet, View, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function MenuButton({ onPress }: { onPress: () => void }) {
  let insets;
  try {
    insets = useSafeAreaInsets();
  } catch (e) {
    insets = { top: 0, left: 0, right: 0, bottom: 0 } as any;
  }

  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        { alignItems: "flex-start" },
        Platform.OS === "web" ? { pointerEvents: "none" } : {},
      ]}
    >
      <Pressable
        onPress={onPress}
        testID="menu-button"
        style={({ pressed }) => [
          // no web, include boxShadow; keep native shadow props for iOS/Android
          Platform.OS === "web" ? { ...styles.btn, pointerEvents: "auto" } : styles.btn,
          { marginTop: Math.max(insets.top, 10) + 6, marginLeft: 10 },
          pressed && { opacity: 0.85 },
        ]}
      >
        <Feather name="menu" size={22} color="#0F172A" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: "rgba(255,255,255,0.95)",
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    // sombra iOS
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    // web box-shadow
    boxShadow: Platform.OS === "web" ? "0px 4px 10px rgba(0,0,0,0.08)" : undefined,
    // sombra Android
    elevation: 6,
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.06)",
  },
});
