import type { AuthUser } from '../types';
import { api, data } from './client';

export type LoginResponse = { accessToken: string; user: AuthUser };

export const login = (email: string, password: string) =>
  api.post<LoginResponse>('/auth/login', { email, password }).then(data);
