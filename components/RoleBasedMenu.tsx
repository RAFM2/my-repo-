/**
 * Menu Condicional baseado em Roles
 * Mostra apenas opções permitidas para cada tipo de utilizador
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { usePermission } from './ProtectedRoute';
import { UserRole } from '@/types/roles';
import { Ionicons } from '@expo/vector-icons';

interface MenuItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  route: string;
  roles: UserRole[];
  badge?: string;
}

const menuItems: MenuItem[] = [
  // Opções para GUEST
  {
    icon: 'log-in-outline',
    label: 'Login',
    route: '/auth/login',
    roles: [UserRole.GUEST]
  },
  {
    icon: 'person-add-outline',
    label: 'Registar',
    route: '/auth/registar',
    roles: [UserRole.GUEST]
  },
  {
    icon: 'calendar-outline',
    label: 'Ver Eventos',
    route: '/eventos/listaeventos',
    roles: [UserRole.GUEST, UserRole.USER, UserRole.ADMIN]
  },
  {
    icon: 'information-circle-outline',
    label: 'Sobre',
    route: '/paginas/sobre',
    roles: [UserRole.GUEST, UserRole.USER, UserRole.ADMIN]
  },
  
  // Opções para USER
  {
    icon: 'person-outline',
    label: 'Meu Perfil',
    route: '/perfil/editarperfil',
    roles: [UserRole.USER, UserRole.ADMIN]
  },
  {
    icon: 'add-circle-outline',
    label: 'Reservar Evento',
    route: '/eventos/reservar_evento',
    roles: [UserRole.USER, UserRole.ADMIN]
  },
  {
    icon: 'card-outline',
    label: 'Pagamentos',
    route: '/financeiro/resume_de_cotas',
    roles: [UserRole.USER, UserRole.ADMIN]
  },
  {
    icon: 'chatbubbles-outline',
    label: 'Contactos',
    route: '/contactos/contactos',
    roles: [UserRole.USER, UserRole.ADMIN]
  },
  {
    icon: 'bulb-outline',
    label: 'Sugerir Evento',
    route: '/eventos/sugerirevento',
    roles: [UserRole.USER, UserRole.ADMIN]
  },
  
  // Opções ADMIN
  {
    icon: 'shield-checkmark-outline',
    label: 'Painel Admin',
    route: '/admin',
    roles: [UserRole.ADMIN],
    badge: 'ADMIN'
  },
  {
    icon: 'people-outline',
    label: 'Gerir Utilizadores',
    route: '/admin/users',
    roles: [UserRole.ADMIN]
  },
  {
    icon: 'calendar-sharp',
    label: 'Gerir Eventos',
    route: '/admin/events',
    roles: [UserRole.ADMIN]
  },
  {
    icon: 'cash-outline',
    label: 'Pagamentos',
    route: '/admin/payments',
    roles: [UserRole.ADMIN]
  },
  {
    icon: 'stats-chart-outline',
    label: 'Analytics',
    route: '/admin/analytics',
    roles: [UserRole.ADMIN]
  },
  {
    icon: 'list-outline',
    label: 'Reservas',
    route: '/admin/reservations',
    roles: [UserRole.ADMIN]
  }
];

export function RoleBasedMenu() {
  const router = useRouter();
  const { role } = usePermission();

  // Filtrar itens do menu baseado no role
  const visibleItems = menuItems.filter(item => item.roles.includes(role));

  const handleNavigation = (route: string) => {
    router.push(route as any);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Menu</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>
            {role === UserRole.ADMIN ? '👑 Admin' : 
             role === UserRole.USER ? '👤 Utilizador' : 
             '👋 Visitante'}
          </Text>
        </View>
      </View>

      {visibleItems.map((item, index) => (
        <TouchableOpacity
          key={`${item.route}-${index}`}
          style={styles.menuItem}
          onPress={() => handleNavigation(item.route)}
        >
          <View style={styles.menuItemContent}>
            <Ionicons name={item.icon} size={24} color="#007AFF" />
            <Text style={styles.menuItemText}>{item.label}</Text>
            {item.badge && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.badge}</Text>
              </View>
            )}
          </View>
          <Ionicons name="chevron-forward-outline" size={20} color="#999" />
        </TouchableOpacity>
      ))}

      {role !== UserRole.GUEST && (
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {role === UserRole.ADMIN 
              ? 'Tens acesso total ao sistema' 
              : 'Conta de utilizador ativa'}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

// Componente de botão de ação condicional
interface ConditionalActionProps {
  requiredRole: UserRole | UserRole[];
  onPress: () => void;
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: any;
  deniedMessage?: string;
}

export function ConditionalAction({
  requiredRole,
  onPress,
  label,
  icon,
  style,
  deniedMessage = 'Sem permissão'
}: ConditionalActionProps) {
  const { role, hasRole } = usePermission();
  const hasPermission = hasRole(requiredRole);

  if (!hasPermission) {
    return (
      <View style={[styles.disabledButton, style]}>
        {icon && <Ionicons name={icon} size={20} color="#999" />}
        <Text style={styles.disabledText}>{deniedMessage}</Text>
      </View>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.actionButton, style]}
      onPress={onPress}
    >
      {icon && <Ionicons name={icon} size={20} color="#fff" />}
      <Text style={styles.actionText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  roleBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  roleText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuItemText: {
    fontSize: 16,
    marginLeft: 12,
    color: '#333',
    flex: 1,
  },
  badge: {
    backgroundColor: '#FF9500',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 8,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    color: '#666',
    fontSize: 12,
    fontStyle: 'italic',
  },
  actionButton: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    flexDirection: 'row',
    backgroundColor: '#e0e0e0',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  disabledText: {
    color: '#999',
    fontSize: 16,
  },
});
