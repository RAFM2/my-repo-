/**
 * Toast Utility
 * Sistema centralizado de notificações
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated, TouchableWithoutFeedback } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

export class ToastManager {
  private static instance: ToastManager;
  private callbacks: ((toast: ToastProps) => void)[] = [];

  static getInstance(): ToastManager {
    if (!ToastManager.instance) {
      ToastManager.instance = new ToastManager();
    }
    return ToastManager.instance;
  }

  subscribe(callback: (toast: ToastProps) => void) {
    this.callbacks.push(callback);
    return () => {
      this.callbacks = this.callbacks.filter(cb => cb !== callback);
    };
  }

  show(props: ToastProps) {
    this.callbacks.forEach(callback => callback(props));
  }

  success(message: string) {
    this.show({ message, type: 'success', duration: 3000 });
  }

  error(message: string) {
    this.show({ message, type: 'error', duration: 3000 });
  }

  info(message: string) {
    this.show({ message, type: 'info', duration: 3000 });
  }

  warning(message: string) {
    this.show({ message, type: 'warning', duration: 3000 });
  }
}

export function Toast() {
  const [toasts, setToasts] = useState<(ToastProps & { id: string })[]>([]);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const unsubscribe = ToastManager.getInstance().subscribe((toast) => {
      const id = Math.random().toString(36).substr(2, 9);
      const toastWithId = { ...toast, id };

      setToasts(prev => [...prev, toastWithId]);

      const duration = toast.duration || 3000;
      const timer = setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, duration);

      return () => clearTimeout(timer);
    });

    return unsubscribe;
  }, []);

  if (toasts.length === 0) return null;

  const currentToast = toasts[0];
  const typeStyles = {
    success: { bgColor: '#34C759', icon: 'checkmark-circle' },
    error: { bgColor: '#FF3B30', icon: 'alert-circle' },
    info: { bgColor: '#007AFF', icon: 'information-circle' },
    warning: { bgColor: '#FF9500', icon: 'warning' },
  };

  const style = typeStyles[currentToast.type || 'info'];

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.toast,
          { backgroundColor: style.bgColor, opacity: fadeAnim },
        ]}
      >
        <Ionicons name={style.icon as any} size={20} color="#fff" />
        <Text style={styles.message}>{currentToast.message}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    paddingTop: 16,
    paddingHorizontal: 16,
    pointerEvents: 'none',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  message: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
});
