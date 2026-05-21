import axios from 'axios';
import type { Lead, Developer, DashboardStats, User, Credentials } from '@/types/index';

const baseURL = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api';

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// Auth
export const login = (data: { email: string; password: string }) =>
  api.post<{ token: string; user: User }>('/auth/login', data);

export const getMe = () =>
  api.get<{ user: User }>('/auth/me');

export const createUser = (data: Record<string, unknown>) =>
  api.post<{ user: User; credentials: Credentials }>('/auth/users', data);

export const getSalesUsers = () =>
  api.get<User[]>('/auth/users/sales');

// Leads
export const getLeads = (params?: Record<string, string>) =>
  api.get<Lead[]>('/leads', { params });

export const getLead = (id: string) =>
  api.get<Lead>(`/leads/${id}`);

export const createLead = (data: Record<string, unknown>) =>
  api.post<Lead>('/leads', data);

export const updateLead = (id: string, data: Record<string, unknown>) =>
  api.put<Lead>(`/leads/${id}`, data);

export const deleteLead = (id: string) =>
  api.delete<{ message: string }>(`/leads/${id}`);

export const addNote = (id: string, text: string) =>
  api.post(`/leads/${id}/notes`, { text });

// Developers
export const getDevelopers = (params?: Record<string, string>) =>
  api.get<Developer[]>('/developers', { params });

export const getDeveloper = (id: string) =>
  api.get<Developer>(`/developers/${id}`);

export const getMyProfile = () =>
  api.get<Developer>('/developers/me');

export const createDeveloper = (data: Record<string, unknown>) =>
  api.post<{ developer: Developer; credentials: Credentials }>('/developers', data);

export const updateDeveloper = (id: string, data: Record<string, unknown>) =>
  api.put<Developer>(`/developers/${id}`, data);

export const updateAvailability = (id: string, data: { availability: string; availableFrom?: string | null }) =>
  api.put<Developer>(`/developers/${id}/availability`, data);

// Dashboard
export const getDashboardStats = () =>
  api.get<DashboardStats>('/dashboard/stats');
