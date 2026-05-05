import type { Role } from './auth';

export type MetricCategory = 'revenue' | 'users' | 'performance' | 'conversion';
export type MetricUnit = '$' | '%' | 'ms' | 'count';
export type EventSeverity = 'info' | 'warning' | 'critical';
export type ReportType = 'daily' | 'weekly' | 'monthly' | 'custom';
export type ReportStatus = 'pending' | 'processing' | 'ready' | 'failed';
export type ReportFormat = 'csv' | 'pdf';
export type ThemePreference = 'light' | 'dark' | 'system';

export interface Metric {
  id: number;
  name: string;
  category: MetricCategory;
  value: number;
  unit: MetricUnit;
  recorded_at: string;
  source: string;
  metadata: Record<string, unknown> | null;
}

export interface MetricEvent {
  id: number;
  type: string;
  title: string;
  description: string | null;
  severity: EventSeverity;
  source: string;
  user_id: number | null;
  metadata: Record<string, unknown> | null;
  occurred_at: string;
}

export interface Report {
  id: number;
  user_id: number;
  name: string;
  type: ReportType;
  status: ReportStatus;
  filters: ReportFilters;
  file_path: string | null;
  error_message: string | null;
  generated_at: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReportFilters {
  from: string;
  to: string;
  categories?: MetricCategory[];
  format: ReportFormat;
}

export interface UserPreference {
  id: number;
  user_id: number;
  theme: ThemePreference;
  dashboard_layout: DashboardLayout;
  default_date_range: DateRangePreset;
  notifications_enabled: boolean;
  timezone: string;
}

export interface DashboardLayout {
  widgets: string[];
}

export type DateRangePreset = 'today' | '7d' | '30d' | '90d' | '1y' | 'custom';

export interface User {
  id: number;
  name: string;
  email: string;
  avatar: string | null;
  timezone: string;
  last_login_at: string | null;
  is_active: boolean;
  roles: Role[];
  created_at: string;
}

export interface DateRange {
  from: Date;
  to: Date;
}

export interface TimeSeriesPoint {
  date: string;
  value: number;
  label?: string;
}

export interface BreakdownItem {
  name: string;
  value: number;
  percentage: number;
  color?: string;
}
