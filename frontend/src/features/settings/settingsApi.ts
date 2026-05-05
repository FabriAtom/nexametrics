import apiClient from '@/lib/axios';
import type { ApiResponse, PreferencesResponse, ProfileUpdatePayload, PasswordUpdatePayload } from '@/types/api';
import type { UserPreference, ThemePreference, DateRangePreset } from '@/types/models';

export const settingsApi = {
  async updateProfile(payload: ProfileUpdatePayload): Promise<ApiResponse<null>> {
    const { data } = await apiClient.patch<ApiResponse<null>>(
      '/api/v1/settings/profile',
      payload,
    );
    return data;
  },

  async uploadAvatar(file: File): Promise<ApiResponse<{ avatar: string }>> {
    const formData = new FormData();
    formData.append('avatar', file);
    const { data } = await apiClient.post<ApiResponse<{ avatar: string }>>(
      '/api/v1/settings/avatar',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return data;
  },

  async updatePassword(payload: PasswordUpdatePayload): Promise<ApiResponse<null>> {
    const { data } = await apiClient.patch<ApiResponse<null>>(
      '/api/v1/settings/password',
      payload,
    );
    return data;
  },

  async getPreferences(): Promise<UserPreference> {
    const { data } = await apiClient.get<PreferencesResponse>(
      '/api/v1/settings/preferences',
    );
    return data.data;
  },

  async updatePreferences(payload: Partial<{
    theme: ThemePreference;
    default_date_range: DateRangePreset;
    notifications_enabled: boolean;
    timezone: string;
  }>): Promise<ApiResponse<null>> {
    const { data } = await apiClient.patch<ApiResponse<null>>(
      '/api/v1/settings/preferences',
      payload,
    );
    return data;
  },
};
