// services/api.ts
import { Platform } from "react-native";

// Detectar se é web ou mobile
const isWeb = typeof window !== 'undefined' && !Platform.OS?.includes('android') && !Platform.OS?.includes('ios');

// Usa variável de ambiente quando disponível; senão escolhe host adequado por plataforma.
const ENV_API = process.env.EXPO_PUBLIC_API_URL;
const API =
  (ENV_API && ENV_API.replace(/\/$/, "")) ||
  (isWeb || Platform.OS === "web"
    ? "http://localhost:3001"
    : Platform.OS === "android"
    ? "http://10.0.2.2:3001"
    : "http://localhost:3001");

// Log do host efetivo para diagnosticar no emulador/dispositivo
try {
  // Evitar ruído em produção: só logar uma vez
  // @ts-ignore
  if (!(global as any).__API_LOGGED__) {
    // @ts-ignore
    (global as any).__API_LOGGED__ = true;
    console.log("[api] Base URL:", API, "platform:", Platform.OS);
  }
} catch {}
// Corrigido: nunca usar teu-backend.com, sempre IP local ou variável de ambiente
// Para configurar manualmente, podes definir EXPO_PUBLIC_API_URL
// Exemplo: EXPO_PUBLIC_API_URL=http://192.168.1.100:3001 expo start

// Helper para construir URL completo de imagens
export function getImageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith('http')) return path; // já é URL completo
  return `${API}${path.startsWith('/') ? path : '/' + path}`;
}

export type User = {
  id: number;
  username: string;
  email: string | null;
  birthDate: string | null;
  citizenCard: string | null;
  created_at: string;
  role?: "ADMIN" | "USER" | "GUEST";
  isMember?: boolean;
};

export type Payment = {
  id: number;
  user_id: number;
  reservation_id?: number | null;
  amount: number;
  provider?: string | null;
  status: string;
  transaction_ref?: string | null;
  type?: string;
  metadata?: string | null;
  created_at?: string;
};

export type ChatMessage = {
  id: number;
  userId: number;
  text: string;
  sender: "user" | "admin";
  createdAt: string;
};

export type Event = {
  id: number;
  title: string;
  description?: string;
  date?: string | null;
  image_url?: string | null;
  location?: string | null;
  starts_at?: string | null;
  ends_at?: string | null;
  capacity?: number;
  price?: number;
  isPaid?: boolean;
};

type LoginRes = { token: string; role?: "admin" | "user" };
type MeRes = { user: User };
type RegisterRes = { user: User };
type PayMembershipRes = { success: boolean; payment: Payment; reference: string };
type MembershipPaymentsRes = { payments: Payment[] };

async function http<T>(url: string, init?: RequestInit): Promise<T> {
  try {
    const res = await fetch(url, init);
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      try {
        const json = JSON.parse(text);
        const errMsg = (json && (json.error || json.message)) || text || `HTTP ${res.status}`;
        throw new Error(errMsg);
      } catch {
        throw new Error(text || `HTTP ${res.status}`);
      }
    }
    return res.json() as Promise<T>;
  } catch (e: any) {
    console.log("[api] Network error:", e?.message || e, "URL:", url);
    throw e;
  }
}

export function register(
  username: string,
  password: string,
  opts?: { email?: string; birthDate?: string; citizenCard?: string }
) {
  return http<RegisterRes>(`${API}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password, email: opts?.email ?? null, birthDate: opts?.birthDate ?? null, citizenCard: opts?.citizenCard ?? null }),
  });
}


export function login(username: string, password: string) {
  return http<LoginRes>(`${API}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
}


export function getMe(token: string) {
  return http<MeRes>(`${API}/api/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}


export function updateMe(
  token: string,
  data: { email?: string; birthDate?: string; citizenCard?: string }
) {
  return http<MeRes>(`${API}/api/me`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
}


type MessagesRes = { items: ChatMessage[] };
type CreateMsgRes = { items: ChatMessage[] };

export function getMessages(token: string) {
  return http<MessagesRes>(`${API}/api/messages`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function createMessage(token: string, text: string) {
  return http<CreateMsgRes>(`${API}/api/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ text }),
  });
}

// --- Admin / domain APIs ---
type EventsRes = { events: Array<Event> };
type EventRes = { event: Event };

export function getEvents() {
  return http<EventsRes>(`${API}/api/events`);
}

export function createEvent(
  token: string,
  data: {
    title: string;
    description?: string;
    date?: string;
    location?: string;
    starts_at?: string;
    ends_at?: string;
    capacity?: number;
    price?: number;
    isPaid?: boolean;
    imageBase64?: string;
  }
) {
  return http<EventRes>(`${API}/api/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
}

export function deleteEvent(token: string, id: number) {
  return http<{ deleted: number }>(`${API}/api/events/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function getReservations(token?: string) {
  return http<any>(`${API}/api/reservations`, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined);
}

export function deleteReservation(token: string, id: number) {
  return http<{ deleted: number }>(`${API}/api/reservations/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
}

export function requestMembershipPayment(token: string, amount: number, provider?: string) {
  return http<PayMembershipRes>(`${API}/api/memberships/pay`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ amount, provider }),
  });
}

export function getMembershipPayments(token: string) {
  return http<MembershipPaymentsRes>(`${API}/api/memberships/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function getUsers(token: string) {
  return http<any>(`${API}/api/admin/users`, { headers: { Authorization: `Bearer ${token}` } });
}

export function deleteUser(token: string, id: number) {
  return http<any>(`${API}/api/admin/users/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
}
