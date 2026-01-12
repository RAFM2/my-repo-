/**
 * API Admin Service
 * Serviços para gerenciar dados administrativos
 */

import { API, getImageUrl } from './api';

export interface AdminStats {
  users: number;
  events: number;
  reservations: number;
  payments: number;
  recentUsers: any[];
  recentLogins: number;
}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  role: 'ADMIN' | 'USER' | 'GUEST';
  is_member: number;
  created_at: string;
}

export interface SecurityLog {
  id: number;
  timestamp: string;
  userId: number;
  username: string;
  userRole: string;
  action: string;
  resource?: string;
  path?: string;
  method?: string;
  success: number;
  message?: string;
  metadata?: any;
}

/**
 * Obter dashboard com estatísticas
 */
export async function getAdminDashboard(token: string): Promise<AdminStats> {
  const response = await fetch(`${API}/api/admin/dashboard`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Erro ao carregar dashboard');
  return response.json();
}

/**
 * Listar utilizadores com filtros
 */
export async function listAdminUsers(
  token: string,
  options?: { role?: string; search?: string }
): Promise<{ users: AdminUser[] }> {
  const params = new URLSearchParams();
  if (options?.role) params.append('role', options.role);
  if (options?.search) params.append('search', options.search);

  const response = await fetch(`${API}/api/admin/users?${params}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Erro ao listar utilizadores');
  return response.json();
}

/**
 * Obter detalhes de um utilizador
 */
export async function getAdminUserDetail(
  token: string,
  userId: number
): Promise<any> {
  const response = await fetch(`${API}/api/admin/users/${userId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Erro ao obter detalhes do utilizador');
  return response.json();
}

/**
 * Editar utilizador
 */
export async function updateAdminUser(
  token: string,
  userId: number,
  data: { email?: string; role?: string; is_member?: number }
): Promise<{ user: AdminUser }> {
  const response = await fetch(`${API}/api/admin/users/${userId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });
  if (!response.ok) throw new Error('Erro ao atualizar utilizador');
  return response.json();
}

/**
 * Apagar utilizador
 */
export async function deleteAdminUser(
  token: string,
  userId: number
): Promise<{ success: boolean; message: string }> {
  const response = await fetch(`${API}/api/admin/users/${userId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Erro ao apagar utilizador');
  return response.json();
}

/**
 * Resetar password de utilizador
 */
export async function resetUserPassword(
  token: string,
  userId: number,
  newPassword: string
): Promise<{ success: boolean; message: string }> {
  const response = await fetch(`${API}/api/admin/users/${userId}/reset-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ newPassword })
  });
  if (!response.ok) throw new Error('Erro ao resetar password');
  return response.json();
}

/**
 * Obter logs de auditoria
 */
export async function getSecurityLogs(
  token: string,
  options?: { action?: string; userId?: number; days?: number; limit?: number }
): Promise<{ logs: SecurityLog[] }> {
  const params = new URLSearchParams();
  if (options?.action) params.append('action', options.action);
  if (options?.userId) params.append('userId', options.userId.toString());
  if (options?.days) params.append('days', options.days.toString());
  if (options?.limit) params.append('limit', options.limit.toString());

  const response = await fetch(`${API}/api/admin/logs?${params}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Erro ao obter logs');
  return response.json();
}

/**
 * Obter estatísticas dos logs
 */
export async function getLogsStats(
  token: string,
  days: number = 7
): Promise<any> {
  const response = await fetch(`${API}/api/admin/logs/stats?days=${days}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Erro ao obter estatísticas dos logs');
  return response.json();
}
