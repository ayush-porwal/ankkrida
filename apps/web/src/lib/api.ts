import type { ApiResponse } from '@ankkrida/shared';
import { getApiUrl } from './utils';

const API_URL = getApiUrl();

export async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || `HTTP error ${response.status}`);
  }

  return response.json();
}

export const api = {
  // Sessions
  createSession: (data: { name: string; hostId: string }) =>
    apiRequest('/api/sessions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getSession: (id: string) => apiRequest(`/api/sessions/${id}`),

  updateSession: (id: string, data: Partial<{ name: string; status: string }>) =>
    apiRequest(`/api/sessions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteSession: (id: string) =>
    apiRequest(`/api/sessions/${id}`, { method: 'DELETE' }),

  joinSession: (sessionId: string, userId: string, role?: string) =>
    apiRequest(`/api/sessions/${sessionId}/join`, {
      method: 'POST',
      body: JSON.stringify({ userId, role }),
    }),

  leaveSession: (sessionId: string, userId: string) =>
    apiRequest(`/api/sessions/${sessionId}/leave`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    }),

  // Tickets
  createTicket: (data: {
    sessionId: string;
    title: string;
    description?: string;
    jiraKey?: string;
    jiraUrl?: string;
  }) =>
    apiRequest('/api/tickets', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getTicket: (id: string) => apiRequest(`/api/tickets/${id}`),

  updateTicket: (
    id: string,
    data: Partial<{
      title: string;
      description: string;
      status: string;
      finalEstimate: number;
    }>
  ) =>
    apiRequest(`/api/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteTicket: (id: string) =>
    apiRequest(`/api/tickets/${id}`, { method: 'DELETE' }),

  importJiraTickets: (data: { sessionId: string; jql?: string; ticketKeys?: string[] }) =>
    apiRequest('/api/tickets/import-jira', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Users
  getUser: (id: string) => apiRequest(`/api/users/${id}`),

  updateUser: (id: string, data: Partial<{ name: string; avatarUrl: string }>) =>
    apiRequest(`/api/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  // Auth
  login: () => apiRequest('/api/auth/login'),

  getMe: () => apiRequest('/api/auth/me'),

  logout: () => apiRequest('/api/auth/logout', { method: 'POST' }),
};
