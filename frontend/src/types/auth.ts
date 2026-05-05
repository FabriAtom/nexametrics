export type Role = 'super_admin' | 'admin' | 'manager' | 'viewer';

export type Permission =
  | 'view_dashboard'
  | 'manage_users'
  | 'export_reports'
  | 'view_analytics';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  avatar: string | null;
  timezone: string;
  last_login_at: string | null;
  is_active: boolean;
  roles: Role[];
  permissions: Permission[];
  created_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  remember: boolean;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}
