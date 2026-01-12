import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Switch, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../../components/ThemedText';
import { ThemedView } from '../../components/ThemedView';
import { useAuth } from '../../context/AuthContext';
import { ToastManager } from '../../components/Toast';

interface SettingItem {
  id: string;
  label: string;
  description: string;
  icon: string;
  type: 'toggle' | 'button';
  value?: boolean;
  onToggle?: (value: boolean) => void;
  onPress?: () => void;
}

export default function SettingsAdminPage() {
  const { user, signOut } = useAuth();
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [debugMode, setDebugMode] = useState(false);

  const settings: SettingItem[] = [
    {
      id: 'email-notifications',
      label: 'Notificações por Email',
      description: 'Receba alertas de atividade importante',
      icon: 'mail-outline',
      type: 'toggle',
      value: emailNotifications,
      onToggle: (value) => {
        setEmailNotifications(value);
        ToastManager.getInstance().success(
          value ? 'Notificações ativadas' : 'Notificações desativadas'
        );
      },
    },
    {
      id: 'maintenance-mode',
      label: 'Modo Manutenção',
      description: 'Impede acesso de utilizadores normais',
      icon: 'construction-outline',
      type: 'toggle',
      value: maintenanceMode,
      onToggle: (value) => {
        setMaintenanceMode(value);
        ToastManager.getInstance().warning(
          value ? 'Modo manutenção ativado' : 'Modo manutenção desativado'
        );
      },
    },
    {
      id: 'debug-mode',
      label: 'Modo Debug',
      description: 'Exibe informações técnicas no sistema',
      icon: 'bug-outline',
      type: 'toggle',
      value: debugMode,
      onToggle: (value) => {
        setDebugMode(value);
        ToastManager.getInstance().info(
          value ? 'Modo debug ativado' : 'Modo debug desativado'
        );
      },
    },
    {
      id: 'export-data',
      label: 'Exportar Dados',
      description: 'Faz backup de todos os dados do sistema',
      icon: 'download-outline',
      type: 'button',
      onPress: () => {
        Alert.alert(
          'Exportar Dados',
          'Este processo pode levar alguns minutos. Deseja continuar?',
          [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Exportar',
              onPress: () => {
                ToastManager.getInstance().success('Exportação iniciada. Verifique os downloads.');
              },
            },
          ]
        );
      },
    },
    {
      id: 'clear-cache',
      label: 'Limpar Cache',
      description: 'Remove dados de cache armazenados localmente',
      icon: 'trash-outline',
      type: 'button',
      onPress: () => {
        Alert.alert(
          'Limpar Cache',
          'Esta ação não pode ser desfeita. Deseja continuar?',
          [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Limpar',
              style: 'destructive',
              onPress: () => {
                ToastManager.getInstance().success('Cache limpo com sucesso');
              },
            },
          ]
        );
      },
    },
    {
      id: 'reset-database',
      label: 'Reiniciar Base de Dados',
      description: 'Volta a base de dados ao estado inicial (⚠️ Perigoso)',
      icon: 'warning-outline',
      type: 'button',
      onPress: () => {
        Alert.alert(
          'Reiniciar Base de Dados',
          '⚠️ AVISO: Esta ação é IRREVERSÍVEL e eliminará TODOS os dados!',
          [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Eliminar Tudo',
              style: 'destructive',
              onPress: () => {
                ToastManager.getInstance().error('Operação cancelada por segurança');
              },
            },
          ]
        );
      },
    },
  ];

  const handleLogout = () => {
    Alert.alert('Terminar Sessão', 'Tem a certeza que deseja sair?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: signOut,
      },
    ]);
  };

  const SettingRow = ({ setting }: { setting: SettingItem }) => (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={setting.type === 'button' ? setting.onPress : undefined}
      activeOpacity={0.6}
    >
      <View style={styles.settingIcon}>
        <Ionicons name={setting.icon as any} size={24} color="#007AFF" />
      </View>
      <View style={styles.settingContent}>
        <ThemedText style={styles.settingLabel}>{setting.label}</ThemedText>
        <ThemedText style={styles.settingDescription}>{setting.description}</ThemedText>
      </View>
      {setting.type === 'toggle' && (
        <Switch
          value={setting.value || false}
          onValueChange={setting.onToggle}
          trackColor={{ false: '#ccc', true: '#81C784' }}
        />
      )}
      {setting.type === 'button' && (
        <Ionicons name="chevron-forward-outline" size={20} color="#999" />
      )}
    </TouchableOpacity>
  );

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <ThemedText style={styles.headerTitle}>Configurações</ThemedText>
          <ThemedText style={styles.headerSubtitle}>
            Administrador: {user?.username || 'N/A'}
          </ThemedText>
        </View>

        {/* Secção de Notificações */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Notificações</ThemedText>
          {settings.slice(0, 1).map((setting) => (
            <SettingRow key={setting.id} setting={setting} />
          ))}
        </View>

        {/* Secção do Sistema */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Sistema</ThemedText>
          {settings.slice(1, 3).map((setting) => (
            <SettingRow key={setting.id} setting={setting} />
          ))}
        </View>

        {/* Secção de Dados */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Dados</ThemedText>
          {settings.slice(3).map((setting) => (
            <SettingRow key={setting.id} setting={setting} />
          ))}
        </View>

        {/* Secção de Informações */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Informações do Sistema</ThemedText>
          <View style={styles.infoBox}>
            <View style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>Versão:</ThemedText>
              <ThemedText style={styles.infoValue}>1.0.0</ThemedText>
            </View>
            <View style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>Build:</ThemedText>
              <ThemedText style={styles.infoValue}>2024.01.12</ThemedText>
            </View>
            <View style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>Ambiente:</ThemedText>
              <ThemedText style={styles.infoValue}>Production</ThemedText>
            </View>
            <View style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>Base de Dados:</ThemedText>
              <ThemedText style={styles.infoValue}>SQLite v3.41</ThemedText>
            </View>
          </View>
        </View>

        {/* Botão de Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#fff" />
          <ThemedText style={styles.logoutText}>Terminar Sessão</ThemedText>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <ThemedText style={styles.footerText}>
            © 2024 PAWA - Sistema de Gestão
          </ThemedText>
          <ThemedText style={styles.footerVersion}>
            Desenvolvido com ♥ em Portugal
          </ThemedText>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#999',
    marginTop: 4,
  },
  section: {
    marginHorizontal: 8,
    marginVertical: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    marginLeft: 8,
    marginBottom: 8,
    marginTop: 12,
    textTransform: 'uppercase',
  },
  settingRow: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginHorizontal: 8,
    marginVertical: 4,
    borderRadius: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#f0f7ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: '#999',
  },
  infoBox: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginHorizontal: 8,
    padding: 14,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 13,
    color: '#333',
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginVertical: 16,
    paddingVertical: 14,
    borderRadius: 8,
    gap: 8,
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
  },
  footerVersion: {
    fontSize: 11,
    color: '#bbb',
    marginTop: 4,
  },
});
