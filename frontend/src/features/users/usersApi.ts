import apiClient from '@/lib/axios';
import type { ApiResponse, UsersListResponse, UserResponse } from '@/types/api';
import type { Role } from '@/types/auth';

export const usersApi = {
  async list(params: {
    page?: number;
    search?: string;
    role?: Role;
    is_active?: boolean;
  }): Promise<UsersListResponse> {
    const { data } = await apiClient.get<UsersListResponse>('/api/v1/users', {
      params,
    });
    return data;
  },

  async get(id: number): Promise<UserResponse> {
    const { data } = await apiClient.get<UserResponse>(`/api/v1/users/${id}`);
    return data;
  },

  async invite(payload: { email: string; role: Role }): Promise<ApiResponse<null>> {
    const { data } = await apiClient.post<ApiResponse<null>>(
      '/api/v1/users/invite',
      payload,
    );
    return data;
  },

  async update(
    id: number,
    payload: { role?: Role; is_active?: boolean },
  ): Promise<UserResponse> {
    const { data } = await apiClient.patch<UserResponse>(
      `/api/v1/users/${id}`,
      payload,
    );
    return data;
  },

  async remove(id: number): Promise<ApiResponse<null>> {
    const { data } = await apiClient.delete<ApiResponse<null>>(
      `/api/v1/users/${id}`,
    );
    return data;
  },
};
