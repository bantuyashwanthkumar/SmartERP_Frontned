import type { RoleDefinition, RoleName } from '../types';

export const ROLE_DEFINITIONS: Record<RoleName, RoleDefinition> = {
  ADMIN: {
    role: 'ADMIN',
    label: 'Administrator',
    description: 'Full system access: users, roles, master data, approvals, and audit logs.',
    permissions: ['*'],
  },
  SALES_USER: {
    role: 'SALES_USER',
    label: 'Sales Executive',
    description: 'Create sales orders, check stock, ship orders, and generate customer invoices.',
    permissions: ['dashboard:view', 'sales:manage', 'inventory:view', 'finance:view', 'ai:use'],
  },
  PRODUCTION_PLANNER: {
    role: 'PRODUCTION_PLANNER',
    label: 'Production Planner',
    description: 'Plan production orders, inspect BOM shortages, release work orders.',
    permissions: ['dashboard:view', 'production:manage', 'inventory:view', 'procurement:request', 'ai:use'],
  },
  PURCHASE_MANAGER: {
    role: 'PURCHASE_MANAGER',
    label: 'Purchase Manager',
    description: 'Approve or reject purchase requisitions and monitor supplier performance.',
    permissions: ['dashboard:view', 'procurement:approve', 'procurement:manage', 'inventory:view', 'ai:use'],
  },
  BUYER: {
    role: 'BUYER',
    label: 'Procurement Buyer',
    description: 'Convert approved requisitions to POs, manage suppliers, track deliveries.',
    permissions: ['dashboard:view', 'procurement:manage', 'inventory:view', 'ai:use'],
  },
  WAREHOUSE_USER: {
    role: 'WAREHOUSE_USER',
    label: 'Warehouse Operator',
    description: 'Receive PO goods, adjust stock, pick/pack sales orders, and issue materials.',
    permissions: ['dashboard:view', 'warehouse:manage', 'inventory:manage', 'sales:ship', 'ai:use'],
  },
  QUALITY_USER: {
    role: 'QUALITY_USER',
    label: 'Quality Inspector',
    description: 'Inspect production batches and approve or reject finished goods.',
    permissions: ['dashboard:view', 'quality:manage', 'production:view', 'ai:use'],
  },
  FINANCE_USER: {
    role: 'FINANCE_USER',
    label: 'Finance Controller',
    description: 'Manage customer & supplier invoices, payments, costs, and liabilities.',
    permissions: ['dashboard:view', 'finance:manage', 'sales:view', 'procurement:view', 'ai:use'],
  },
};

export interface DemoCredential {
  email: string;
  password: string;
  role: RoleName;
  name: string;
}

export const DEMO_CREDENTIALS: DemoCredential[] = [
  { email: 'admin@smarterp.com', password: 'Admin@123', role: 'ADMIN', name: 'Aarav Mehta' },
  { email: 'planner@smarterp.com', password: 'Planner@123', role: 'PRODUCTION_PLANNER', name: 'Priya Nair' },
  { email: 'manager@smarterp.com', password: 'Manager@123', role: 'PURCHASE_MANAGER', name: 'Rohan Kulkarni' },
  { email: 'warehouse@smarterp.com', password: 'Warehouse@123', role: 'WAREHOUSE_USER', name: 'Vikram Singh' },
  { email: 'sales@smarterp.com', password: 'Sales@123', role: 'SALES_USER', name: 'Neha Sharma' },
  { email: 'buyer@smarterp.com', password: 'Buyer@123', role: 'BUYER', name: 'Karan Patel' },
  { email: 'quality@smarterp.com', password: 'Quality@123', role: 'QUALITY_USER', name: 'Ananya Verma' },
  { email: 'finance@smarterp.com', password: 'Finance@123', role: 'FINANCE_USER', name: 'Siddharth Rao' },
];
