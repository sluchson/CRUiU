import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser } from '../types';

type AuthState = {
  token: string | null;
  user: AuthUser | null;
  signIn: (token: string, user: AuthUser) => void;
  signOut: () => void;
};

/**
 * Sesja administratora. Stan jest niemutowalny — każda akcja zwraca nowy obiekt,
 * a middleware `persist` zapisuje go w localStorage.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      signIn: (token, user) => set({ token, user }),
      signOut: () => set({ token: null, user: null }),
    }),
    { name: 'cruiu-auth' },
  ),
);

/** Selektory jako czyste funkcje odczytu. */
export const selectIsSignedIn = (state: AuthState): boolean => state.token !== null;
export const selectUser = (state: AuthState): AuthUser | null => state.user;
