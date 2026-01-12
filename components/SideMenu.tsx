// components/SideMenu.tsx
import React, { useEffect, useState, memo } from "react";
import { Pressable, StyleSheet, View, Text, TouchableOpacity, Platform } from "react-native";
import { useRouter, usePathname } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";

type Props = { visible: boolean; onClose: () => void };

type MenuItem = {
  key: string;
  label: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  href?: string;
  children?: { label: string; href: string }[];
};

// === DEFINE O MENU AQUI ===
const ITEMS: MenuItem[] = [
  { key: "home", label: "Página Inicial", href: "/", icon: "home" },
  { key: "sobre", label: "Sobre a Associação", href: "/paginas/sobre", icon: "info" },
  { key: "perfil", label: "Editar Perfil", href: "/perfil/editarperfil", icon: "user" },
  {
    key: "eventos",
    label: "Eventos",
    icon: "calendar",
    children: [
      { label: "Registo", href: "/eventos/registarevento" },
      { label: "Sugerir Evento", href: "/eventos/sugerirevento" },
      { label: "Lista de Eventos", href: "/eventos/reservar_evento" },
      { label: "Pagar Eventos", href: "/eventos/pagar_evento" },
    ],
  },
  {
    key: "cotas",
    label: "Cotas",
    icon: "list",
    children: [
      { label: "Recibo de pagamento", href: "/eventos/recibo" },
      { label: "Cotas", href: "/financeiro/resume_de_cotas" },
    ],
  },
  { key: "contactos", label: "Contactos", href: "/contactos/contactos", icon: "phone" },
  { key: "chat", label: "Chat", href: "/contactos/chat", icon: "message-circle" },
  {
    key: "admin",
    label: "Administração",
    icon: "shield",
    children: [
      { label: "Dashboard", href: "/admin" },
      { label: "Análises", href: "/admin/analytics" },
      { label: "Eventos", href: "/admin/events" },
      { label: "Utilizadores", href: "/admin/users" },
      { label: "Reservas", href: "/admin/reservations" },
      { label: "Pagamentos de Cotas", href: "/admin/payments" },
    ],
  },
  { key: "logout", label: "LogOut", href: "/auth/Logout", icon: "log-out" },
];

// --- SubMenu interno com animação própria ---
const SubMenu = memo(function SubMenu({
  open,
  items,
  onNavigate,
  isActive,
}: {
  open: boolean;
  items: { label: string; href: string }[];
  onNavigate: (href: string) => void;
  isActive: (href: string) => boolean;
}) {
  const h = useSharedValue(0);
  useEffect(() => {
    h.value = withTiming(open ? 1 : 0, { duration: 180 });
  }, [open]);

  const style = useAnimatedStyle(() => ({
    height: interpolate(h.value, [0, 1], [0, items.length * 44 + 8]),
    opacity: interpolate(h.value, [0, 1], [0, 1]),
  }));

  return (
    <Animated.View style={[styles.subContainer, style]}>
      {items.map((sub) => {
        const active = isActive(sub.href);
        return (
          <Pressable
            key={sub.href}
            onPress={() => onNavigate(sub.href)}
            style={({ pressed }) => [
              styles.subItem,
              active && styles.subItemActive,
              pressed && { opacity: 0.9 },
            ]}
          >
            <View style={styles.subBullet} />
            <Text style={[styles.subLabel, active && styles.subLabelActive]}>
              {sub.label}
            </Text>
          </Pressable>
        );
      })}
    </Animated.View>
  );
});

export default function SideMenu({ visible, onClose }: Props) {
  let insets;
  try {
    insets = useSafeAreaInsets();
  } catch (e) {
    insets = { top: 0, left: 0, right: 0, bottom: 0 } as any;
  }
  const router = useRouter();
  const pathname = usePathname();

  // animação painel/backdrop
  const x = useSharedValue(-300);
  const backdrop = useSharedValue(0);
  const [openKey, setOpenKey] = useState<string | null>(null);

  useEffect(() => {
    x.value = withTiming(visible ? 0 : -300, { duration: 220 });
    backdrop.value = withTiming(visible ? 1 : 0, { duration: 220 });
    if (!visible) setOpenKey(null);
  }, [visible]);

  const panelStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdrop.value,
    pointerEvents: visible ? ("auto" as any) : ("none" as any),
  }));

  const isActive = (href?: string) =>
    href ? (href === "/" ? pathname === "/" : pathname.startsWith(href)) : false;

  const navigate = (href: string) => {
  router.replace(href as any); // 👈 evita erro de tipo do expo-router
  onClose();
};

  const onPressMain = (item: MenuItem) => {
    if (item.children?.length) {
      setOpenKey((k) => (k === item.key ? null : item.key));
    } else if (item.href) {
      navigate(item.href);
    }
  };

  return (
    <>
      {/* Backdrop */}
     <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
       <Pressable
        testID="sidemenu-backdrop" // 👈 obrigatório para o teste encontrar
        style={StyleSheet.absoluteFill}
        onPress={onClose}
        />
     </Animated.View>


      {/* Painel lateral */}
      <Animated.View
        testID="side-menu"
        style={[styles.panel, panelStyle, { paddingTop: Math.max(insets.top, 16) }]}
      >
        <Text style={styles.title}>Menu</Text>

        {ITEMS.map((it) => {
          const active = isActive(it.href);
          const hasChildren = !!it.children?.length;
          const open = openKey === it.key;

          const chevronStyle = useAnimatedStyle(() => ({
            transform: [{ rotate: withTiming(open ? "180deg" : "0deg", { duration: 140 }) }],
          }));

          return (
            <View key={it.key}>
              <TouchableOpacity
                testID={it.key === "home" ? "side-toggle" : undefined}
                onPress={() => onPressMain(it)}
                activeOpacity={0.8}
                style={[
                  styles.item,
                  active && styles.itemActive,
                ]}
              >
                <Feather
                  name={it.icon}
                  size={20}
                  color={active ? "#004AAD" : "#0F172A"}
                />
                <Text style={[styles.itemLabel, active && styles.itemLabelActive]}>
                  {it.label}
                </Text>
                {hasChildren && (
                  <Animated.View style={[styles.chevron, chevronStyle]}>
                    <Feather name="chevron-down" size={18} color="#0F172A" />
                  </Animated.View>
                )}
              </TouchableOpacity>

              {hasChildren && (
                <SubMenu
                  open={open}
                  items={it.children!}
                  onNavigate={navigate}
                  isActive={isActive}
                />
              )}
            </View>
          );
        })}
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: "rgba(0,0,0,0.25)" },
  panel: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 300,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    boxShadow: Platform.OS === "web" ? "0px 8px 18px rgba(0,0,0,0.15)" : undefined,
    elevation: 14,
    borderRightWidth: 1,
    borderRightColor: "rgba(15,23,42,0.06)",
  },
  title: { fontSize: 18, fontWeight: "700", color: "#0F172A", marginBottom: 6 },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  itemActive: {
    backgroundColor: "rgba(0,74,173,0.08)",
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  itemLabel: { fontSize: 16, color: "#0F172A", flex: 1 },
  itemLabelActive: { color: "#004AAD", fontWeight: "600" },
  chevron: { width: 20, alignItems: "center" },
  // Submenu
  subContainer: { overflow: "hidden" },
  subItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingLeft: 34,
    gap: 10,
  },
  subItemActive: {
    backgroundColor: "rgba(0,74,173,0.06)",
    borderRadius: 8,
    marginRight: 8,
  },
  subBullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#007AFF" },
  subLabel: { fontSize: 15, color: "#0F172A" },
  subLabelActive: { color: "#004AAD", fontWeight: "600" },
});
