import axiosClient, { USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import { toUser, type ApiUser } from './backendMappers';
import type { AuthResponse, LoginCredentials, User } from '../types';

export const authApi = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    if (USE_DEMO_DATA) {
      const user = demoStore.authenticate(credentials.email, credentials.password);
      return {
        access_token: `demo-jwt-${user.role.toLowerCase()}-${Date.now()}`,
        refresh_token: `demo-refresh-${Date.now()}`,
        token_type: 'bearer',
        user,
      };
    }
    const { data: token } = await axiosClient.post<{ access_token: string }>(
      '/api/v1/auth/login',
      credentials
    );
    localStorage.setItem('access_token', token.access_token);
    return {
      access_token: token.access_token,
      token_type: 'bearer',
      user: await authApi.me(),
    };
  },

  async me(): Promise<User> {
    if (USE_DEMO_DATA) {
      const raw = localStorage.getItem('smarterp_user');
      if (raw) return JSON.parse(raw) as User;
      throw new Error('Not authenticated');
    }
    const { data } = await axiosClient.get<ApiUser>('/api/v1/auth/me');
    return toUser(data);
  },
};
