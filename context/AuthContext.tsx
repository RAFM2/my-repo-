// context/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { login as apiLogin, getMe, User } from "../services/api";

type AuthContextType = {
  user: User | null;
  token: string | null;
  loading: boolean;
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
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // LOGIN
  async function signIn(email: string, password: string) {
    const { token } = await apiLogin(email, password);

    await AsyncStorage.setItem("@auth_token", token);
    setToken(token);

    const me = await getMe(token);
    setUser(me.user);
  }

  // LOGOUT
  async function signOut() {
    setUser(null);
    setToken(null);
    await AsyncStorage.removeItem("@auth_token");
  }

  async function refreshMe() {
    if (!token) return;
    const me = await getMe(token);
    setUser(me.user);
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, signIn, signOut, refreshMe }}>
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

// Provide role-aware helper
export const useIsAdmin = () => {
  const { user } = useAuth();
  return user?.role === 'admin';
};
