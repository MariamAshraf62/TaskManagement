import { api } from '@/api/axios';
import { ENDPOINTS } from '@/api/endpoints';
import { ApiEnvelope, User } from '@/types';

export interface AuthResponse {
  token: string;
  user: User;
}

export const authApi = {
  register: (payload: { name: string; email: string; password: string }) =>
    api
      .post<ApiEnvelope<AuthResponse>>(ENDPOINTS.auth.register, payload)
      .then((res) => res.data.data),

  login: (payload: { email: string; password: string }) =>
    api.post<ApiEnvelope<AuthResponse>>(ENDPOINTS.auth.login, payload).then((res) => res.data.data),

  logout: () => api.post(ENDPOINTS.auth.logout),

  me: () => api.get<ApiEnvelope<User>>(ENDPOINTS.auth.me).then((res) => res.data.data),
};
