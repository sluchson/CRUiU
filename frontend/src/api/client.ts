import axios, { AxiosError } from 'axios';
import { useAuthStore } from '../store/auth';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Wygasła sesja — wylogowanie przenosi użytkownika na ekran logowania.
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      useAuthStore.getState().signOut();
    }
    return Promise.reject(error);
  },
);

type ApiErrorBody = { message?: string; details?: Array<{ field: string; message: string }> };

/** Czysta funkcja: dowolny błąd => komunikat dla użytkownika. */
export const errorMessage = (error: unknown): string =>
  axios.isAxiosError<ApiErrorBody>(error)
    ? (error.response?.data?.details?.map((d) => d.message).join('. ') ||
      error.response?.data?.message ||
      (error.response ? `Błąd serwera (${error.response.status})` : 'Brak połączenia z serwerem'))
    : 'Nieoczekiwany błąd';

/** Wyciąga dane z odpowiedzi — pozwala pisać `api.get(...).then(data)`. */
export const data = <T>(response: { data: T }): T => response.data;
