import { Stack } from "expo-router";

export default function LayoutEventos() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
      }}
    />
  );
}
