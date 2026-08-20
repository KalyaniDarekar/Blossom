import axios from 'axios';
import { useAuthStore } from '@/store/auth.store';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 — auto logout
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      if (typeof window !== 'undefined') window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ────────────────────────────────
export const authApi = {
  signup: (data: { email: string; password: string; name: string; salonName: string }) =>
    api.post('/auth/signup', data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// ─── Salon ───────────────────────────────
export const salonApi = {
  get: () => api.get('/salon'),
  update: (data: Record<string, string>) => api.patch('/salon', data),
};

// ─── Staff ───────────────────────────────
export const staffApi = {
  list: () => api.get('/staff'),
  create: (data: Record<string, unknown>) => api.post('/staff', data),
  update: (id: string, data: Record<string, unknown>) => api.patch(`/staff/${id}`, data),
  delete: (id: string) => api.delete(`/staff/${id}`),
};

// ─── Services ────────────────────────────
export const servicesApi = {
  list: () => api.get('/services'),
  create: (data: Record<string, unknown>) => api.post('/services', data),
  update: (id: string, data: Record<string, unknown>) => api.patch(`/services/${id}`, data),
  delete: (id: string) => api.delete(`/services/${id}`),
};

// ─── Customers ───────────────────────────
export const customersApi = {
  list: (search?: string) => api.get('/customers', { params: search ? { search } : {} }),
  get: (id: string) => api.get(`/customers/${id}`),
  create: (data: Record<string, unknown>) => api.post('/customers', data),
  update: (id: string, data: Record<string, unknown>) => api.patch(`/customers/${id}`, data),
};

// ─── Appointments ─────────────────────────
export const appointmentsApi = {
  list: (params?: { from?: string; to?: string; staffId?: string }) =>
    api.get('/appointments', { params }),
  get: (id: string) => api.get(`/appointments/${id}`),
  create: (data: Record<string, unknown>) => api.post('/appointments', data),
  updateStatus: (id: string, status: string) =>
    api.patch(`/appointments/${id}/status`, { status }),
  reschedule: (id: string, data: { startsAt: string; staffId?: string }) =>
    api.patch(`/appointments/${id}/reschedule`, data),
  cancel: (id: string) => api.delete(`/appointments/${id}`),
};

// ─── Invoices ────────────────────────────
export const invoicesApi = {
  list: () => api.get('/invoices'),
  get: (id: string) => api.get(`/invoices/${id}`),
  create: (data: Record<string, unknown>) => api.post('/invoices', data),
};

// ─── Retention ───────────────────────────
export const retentionApi = {
  atRisk: () => api.get('/retention/at-risk'),
  generateMessage: (customerId: string, channel: string) =>
    api.post('/retention/generate-message', { customerId, channel }),
};

// ─── Analytics ───────────────────────────
export const analyticsApi = {
  dashboard: () => api.get('/analytics/dashboard'),
  revenue: (days?: number) => api.get('/analytics/revenue', { params: { days } }),
};

// ─── Subscriptions ───────────────────────
export const subscriptionApi = {
  createOrder: (data: { plan: string; yearly: boolean }) => api.post('/subscription/create-order', data),
  verifyPayment: (data: any) => api.post('/subscription/verify', data),
};

// ─── Public Booking ──────────────────────
export const publicApi = {
  getSalon: (id: string) => api.get(`/public/salon/${id}`),
  getAvailability: (id: string, params: { date: string; serviceId: string; staffId?: string }) => 
    api.get(`/public/salon/${id}/availability`, { params }),
  book: (id: string, data: any) => api.post(`/public/salon/${id}/book`, data),
};
