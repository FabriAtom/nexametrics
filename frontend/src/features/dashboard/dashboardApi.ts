import apiClient from '@/lib/axios';
import type {
  ApiResponse,
  DashboardOverview,
  DashboardRevenue,
  DashboardUsers,
  DashboardEvents,
} from '@/types/api';

export const dashboardApi = {
  async getOverview(from: string, to: string): Promise<DashboardOverview> {
    const { data } = await apiClient.get<ApiResponse<DashboardOverview>>(
      `/api/v1/dashboard/overview`,
      { params: { from, to } },
    );
    return data.data;
  },

  async getRevenue(
    from: string,
    to: string,
    granularity = 'day',
  ): Promise<DashboardRevenue> {
    const { data } = await apiClient.get<ApiResponse<DashboardRevenue>>(
      `/api/v1/dashboard/revenue`,
      { params: { from, to, granularity } },
    );
    return data.data;
  },

  async getUsers(from: string, to: string): Promise<DashboardUsers> {
    const { data } = await apiClient.get<ApiResponse<DashboardUsers>>(
      `/api/v1/dashboard/users`,
      { params: { from, to } },
    );
    return data.data;
  },

  async getEvents(
    page = 1,
    severity?: string,
  ): Promise<DashboardEvents> {
    const { data } = await apiClient.get<DashboardEvents>(
      `/api/v1/dashboard/events`,
      { params: { page, severity } },
    );
    return data;
  },
};
