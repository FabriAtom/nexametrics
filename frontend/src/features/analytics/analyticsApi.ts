import apiClient from '@/lib/axios';
import type {
  ApiResponse,
  AnalyticsMetrics,
  AnalyticsComparison,
  AnalyticsBreakdown,
  AnalyticsRaw,
} from '@/types/api';
import type { MetricCategory } from '@/types/models';

export const analyticsApi = {
  async getMetrics(params: {
    category: MetricCategory;
    from: string;
    to: string;
    granularity?: string;
  }): Promise<AnalyticsMetrics> {
    const { data } = await apiClient.get<ApiResponse<AnalyticsMetrics>>(
      '/api/v1/analytics/metrics',
      { params },
    );
    return data.data;
  },

  async getComparison(params: {
    period_a_from: string;
    period_a_to: string;
    period_b_from: string;
    period_b_to: string;
    metric: string;
  }): Promise<AnalyticsComparison> {
    const { data } = await apiClient.get<ApiResponse<AnalyticsComparison>>(
      '/api/v1/analytics/comparison',
      { params },
    );
    return data.data;
  },

  async getBreakdown(params: {
    metric: string;
    group_by: string;
    from: string;
    to: string;
  }): Promise<AnalyticsBreakdown> {
    const { data } = await apiClient.get<ApiResponse<AnalyticsBreakdown>>(
      '/api/v1/analytics/breakdown',
      { params },
    );
    return data.data;
  },

  async getRaw(params: {
    page?: number;
    per_page?: number;
    sort?: string;
    direction?: 'asc' | 'desc';
    from?: string;
    to?: string;
    category?: MetricCategory;
  }): Promise<AnalyticsRaw> {
    const { data } = await apiClient.get<AnalyticsRaw>(
      '/api/v1/analytics/raw',
      { params },
    );
    return data;
  },
};
