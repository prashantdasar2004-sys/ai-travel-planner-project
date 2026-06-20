import axios from 'axios';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Trips
export const tripsApi = {
  getAll: () => api.get('/trips'),
  getOne: (id: string) => api.get(`/trips/${id}`),
  create: (data: Record<string, unknown>) => api.post('/trips', data),
  update: (id: string, data: Record<string, unknown>) => api.patch(`/trips/${id}`, data),
  delete: (id: string) => api.delete(`/trips/${id}`),
  addActivity: (tripId: string, dayIndex: number, activity: Record<string, unknown>) =>
    api.post(`/trips/${tripId}/days/${dayIndex}/activities`, activity),
  updateActivity: (tripId: string, dayIndex: number, activityIndex: number, data: Record<string, unknown>) =>
    api.put(`/trips/${tripId}/days/${dayIndex}/activities/${activityIndex}`, data),
  deleteActivity: (tripId: string, dayIndex: number, activityIndex: number) =>
    api.delete(`/trips/${tripId}/days/${dayIndex}/activities/${activityIndex}`),
};

// Itinerary AI
export const itineraryApi = {
  generate: (tripId: string) => api.post(`/itinerary/generate/${tripId}`),
  regenerateDay: (tripId: string, dayNumber: number, instruction?: string) =>
    api.post(`/itinerary/regenerate-day/${tripId}`, { dayNumber, instruction }),
};

export default api;
