import apiClient from '@/lib/axios';
import type { ApiResponse, ReportsListResponse, ReportResponse } from '@/types/api';
import type { ReportType, ReportFormat, MetricCategory } from '@/types/models';

export interface CreateReportPayload {
  name: string;
  type: ReportType;
  format: ReportFormat;
  filters: {
    from: string;
    to: string;
    categories?: MetricCategory[];
  };
}

export const reportsApi = {
  async list(page = 1): Promise<ReportsListResponse> {
    const { data } = await apiClient.get<ReportsListResponse>('/api/v1/reports', {
      params: { page },
    });
    return data;
  },

  async create(payload: CreateReportPayload): Promise<ReportResponse> {
    const { data } = await apiClient.post<ReportResponse>('/api/v1/reports', payload);
    return data;
  },

  async get(id: number): Promise<ReportResponse> {
    const { data } = await apiClient.get<ReportResponse>(`/api/v1/reports/${id}`);
    return data;
  },

  async download(id: number): Promise<void> {
    const response = await apiClient.get(`/api/v1/reports/${id}/download`, {
      responseType: 'blob',
    });
    const blob = new Blob([response.data as BlobPart]);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const disposition = response.headers['content-disposition'] as string | undefined;
    const filename = disposition?.match(/filename="(.+)"/)?.[1] ?? `report-${id}.csv`;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },

  async remove(id: number): Promise<ApiResponse<null>> {
    const { data } = await apiClient.delete<ApiResponse<null>>(`/api/v1/reports/${id}`);
    return data;
  },
};
