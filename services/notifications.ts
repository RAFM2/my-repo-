/**
 * Firebase Cloud Messaging Setup
 * Para notificações push na aplicação PAWA
 */

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// Configurar handler de notificações recebidas
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    console.log('Notificação recebida:', notification);
    return {
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    };
  },
});

/**
 * Registar dispositivo para notificações push
 * @param token - JWT token do utilizador autenticado
 * @returns Promise com expo push token
 */
export async function registerForPushNotifications(token: string): Promise<string | null> {
  try {
    // Verificar se é dispositivo real
    if (!Device.isDevice) {
      console.log('Notificações push requerem dispositivo físico');
      return null;
    }

    // Requisitar permissão
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      console.log('Permissão de notificações negada');
      return null;
    }

    // Obter Expo Push Token
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    const expoPushToken = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    console.log('Expo Push Token:', expoPushToken.data);

    // Guardar token localmente
    await AsyncStorage.setItem('expoPushToken', expoPushToken.data);

    // Enviar token para backend
    try {
      await axios.post(
        'http://localhost:3001/api/notifications/register',
        { expoPushToken: expoPushToken.data },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
    } catch (error) {
      console.warn('Erro ao registar token no backend:', error);
    }

    // Configurar listeners para notificações
    setupNotificationListeners();

    return expoPushToken.data;
  } catch (error) {
    console.error('Erro ao registar para notificações:', error);
    return null;
  }
}

/**
 * Configurar listeners para notificações
 */
function setupNotificationListeners() {
  // Listener para notificações recebidas enquanto app está em foreground
  const subscription1 = Notifications.addNotificationReceivedListener((notification) => {
    console.log('📬 Notificação recebida:', notification);
    // Processar notificação conforme necessário
  });

  // Listener para taps em notificações
  const subscription2 = Notifications.addNotificationResponseReceivedListener(
    (response) => {
      console.log('📲 Notificação tocada:', response);
      const data = response.notification.request.content.data;
      
      // Navegar com base no tipo de notificação
      if (data.type === 'event') {
        // Navegar para detalhes do evento
        console.log('Abrir evento:', data.eventId);
      } else if (data.type === 'message') {
        // Navegar para chat
        console.log('Abrir chat');
      } else if (data.type === 'payment') {
        // Navegar para pagamentos
        console.log('Abrir pagamentos');
      }
    }
  );

  return () => {
    subscription1.remove();
    subscription2.remove();
  };
}

/**
 * Enviar notificação de teste
 */
export async function sendTestNotification() {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '📢 Notificação de Teste',
        body: 'Esta é uma notificação de teste do PAWA',
        data: { type: 'test' },
        badge: 1,
      },
      trigger: {
        seconds: 2,
      } as any,
    });
  } catch (error) {
    console.error('Erro ao enviar notificação:', error);
  }
}

/**
 * Tipos de notificações
 */
export interface PushNotification {
  type: 'event' | 'message' | 'payment' | 'reservation' | 'info';
  title: string;
  body: string;
  data?: Record<string, any>;
  badge?: number;
}

/**
 * Enviar notificação customizada (backend)
 */
export async function sendPushNotification(
  userId: number,
  notification: PushNotification,
  token: string
) {
  try {
    const response = await axios.post(
      'http://localhost:3001/api/notifications/send',
      { userId, notification },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Erro ao enviar notificação:', error);
  }
}

/**
 * Obter notificações não lidas
 */
export async function getUnreadNotifications(token: string) {
  try {
    const response = await axios.get(
      'http://localhost:3001/api/notifications/unread',
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Erro ao obter notificações:', error);
    return { notifications: [] };
  }
}

/**
 * Marcar notificação como lida
 */
export async function markNotificationAsRead(
  notificationId: number,
  token: string
) {
  try {
    const response = await axios.put(
      `http://localhost:3001/api/notifications/${notificationId}/read`,
      {},
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Erro ao marcar notificação:', error);
  }
}
