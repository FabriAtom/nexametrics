import apiClient from '@/lib/axios';
import type { ApiResponse, LoginResponse } from '@/types/api';
import type {
  LoginCredentials,
  ForgotPasswordPayload,
  ResetPasswordPayload,
  AuthUser,
} from '@/types/auth';

export const authApi = {
  async getCsrfCookie() {
    await apiClient.get('/sanctum/csrf-cookie');
  },

  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const { data } = await apiClient.post<ApiResponse<LoginResponse>>(
      '/api/v1/auth/login',
      credentials,
    );
    return data.data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/api/v1/auth/logout');
  },

  async me(): Promise<AuthUser> {
    const { data } = await apiClient.get<ApiResponse<AuthUser>>(
      '/api/v1/auth/me',
    );
    return data.data;
  },

  async refresh(): Promise<string> {
    const { data } = await apiClient.post<ApiResponse<{ token: string }>>(
      '/api/v1/auth/refresh',
    );
    return data.data.token;
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<string> {
    const { data } = await apiClient.post<ApiResponse<null>>(
      '/api/v1/auth/forgot-password',
      payload,
    );
    return data.message ?? 'Email inviata con successo';
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<string> {
    const { data } = await apiClient.post<ApiResponse<null>>(
      '/api/v1/auth/reset-password',
      payload,
    );
    return data.message ?? 'Password reimpostata con successo';
  },
};
