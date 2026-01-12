// context/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { login as apiLogin, getMe, User } from "../services/api";
import { UserRole } from "@/types/roles";

type AuthContextType = {
  user: User | null;
  token: string | null;
  loading: boolean;
  isLoading: boolean; // Alias para compatibilidade
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshMe: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Carregar sessão ao iniciar app
  useEffect(() => {
    (async () => {
      try {
        const storedToken = await AsyncStorage.getItem("@auth_token");

        if (storedToken) {
          setToken(storedToken);

          const me = await getMe(storedToken);
          setUser(me.user);
          console.log('✅ Sessão recuperada:', { username: me.user?.username, role: me.user?.role });
        } else {
          console.log('ℹ️ Nenhuma sessão guardada');
        }
      } catch (error) {
        console.error('❌ Erro ao recuperar sessão:', error);
        await AsyncStorage.removeItem("@auth_token");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // LOGIN
  async function signIn(email: string, password: string) {
    try {
      const response = await apiLogin(email, password);
      const { token: newToken, role, user: userData } = response;

      await AsyncStorage.setItem("@auth_token", newToken);
      setToken(newToken);

      // Usar dados do login ou buscar do /me
      if (userData) {
        setUser({ ...userData, role: role || UserRole.USER });
        console.log('✅ Login bem-sucedido:', { username: userData.username, role: role || UserRole.USER });
      } else {
        const me = await getMe(newToken);
        setUser(me.user);
        console.log('✅ Login bem-sucedido:', { username: me.user?.username, role: me.user?.role });
      }
    } catch (error) {
      console.error('❌ Erro no login:', error);
      throw error;
    }
  }

  // LOGOUT
  async function signOut() {
    console.log('👋 Logout realizado');
    setUser(null);
    setToken(null);
    await AsyncStorage.removeItem("@auth_token");
  }

  async function refreshMe() {
    if (!token) return;
    try {
      const me = await getMe(token);
      setUser(me.user);
      console.log('🔄 Dados do utilizador atualizados');
    } catch (error) {
      console.error('❌ Erro ao atualizar dados:', error);
    }
  }

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        token, 
        loading, 
        isLoading: loading, // Alias
        signIn, 
        signOut, 
        refreshMe 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    console.error("useAuth chamado fora do AuthProvider. Stack:", new Error().stack);
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return ctx;
}

// Helpers para verificar roles
export const useIsAdmin = () => {
  const { user } = useAuth();
  return user?.role === UserRole.ADMIN;
};

export const useIsUser = () => {
  const { user } = useAuth();
  return user?.role === UserRole.USER || user?.role === UserRole.ADMIN;
};

export const useUserRole = () => {
  const { user } = useAuth();
  return user?.role || UserRole.GUEST;
};
