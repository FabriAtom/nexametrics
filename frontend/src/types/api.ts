import type { AuthUser } from './auth';
import type {
  Metric,
  MetricEvent,
  Report,
  User,
  UserPreference,
  TimeSeriesPoint,
  BreakdownItem,
  MetricCategory,
} from './models';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    pagination: PaginationMeta;
  };
}

// Auth
export interface LoginResponse {
  user: AuthUser;
  token?: string;
}

// Dashboard
export interface KpiCard {
  label: string;
  value: number;
  unit: string;
  change_percent: number;
  trend: 'up' | 'down' | 'stable';
  sparkline: TimeSeriesPoint[];
}

export interface DashboardOverview {
  revenue: KpiCard;
  users: KpiCard;
  conversion: KpiCard;
  avg_response_time: KpiCard;
}

export interface DashboardRevenue {
  series: TimeSeriesPoint[];
  period: string;
  granularity: string;
}

export interface DashboardUsers {
  by_source: BreakdownItem[];
  trend: TimeSeriesPoint[];
}

export interface DashboardEvents {
  data: MetricEvent[];
  meta: { pagination: PaginationMeta };
}

// Analytics
export interface AnalyticsMetrics {
  category: MetricCategory;
  series: TimeSeriesPoint[];
  from: string;
  to: string;
}

export interface AnalyticsComparison {
  period_a: { label: string; series: TimeSeriesPoint[] };
  period_b: { label: string; series: TimeSeriesPoint[] };
}

export interface AnalyticsBreakdown {
  items: BreakdownItem[];
  group_by: string;
}

export interface AnalyticsRaw {
  data: Metric[];
  meta: { pagination: PaginationMeta };
}

// Reports
export type ReportsListResponse = PaginatedResponse<Report>;
export type ReportResponse = ApiResponse<Report>;

// Users
export type UsersListResponse = PaginatedResponse<User>;
export type UserResponse = ApiResponse<User>;

// Settings
export interface ProfileUpdatePayload {
  name: string;
  email: string;
  timezone: string;
}

export interface PasswordUpdatePayload {
  current_password: string;
  password: string;
  password_confirmation: string;
}

export type PreferencesResponse = ApiResponse<UserPreference>;
