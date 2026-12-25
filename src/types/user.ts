export type RoleName =
  | 'ADMIN'
  | 'SALES_USER'
  | 'PRODUCTION_PLANNER'
  | 'PURCHASE_MANAGER'
  | 'BUYER'
  | 'WAREHOUSE_USER'
  | 'QUALITY_USER'
  | 'FINANCE_USER';

export interface User {
  id: number;
  name: string;
  email: string;
  role: RoleName;
  department: string;
  is_active: boolean;
  created_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token?: string;
  token_type: 'bearer';
  user: User;
}

export interface RoleDefinition {
  role: RoleName;
  label: string;
  description: string;
  permissions: string[];
}
