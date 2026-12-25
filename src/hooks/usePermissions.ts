import { USE_DEMO_DATA } from '../api/axiosClient';
import { ROLE_DEFINITIONS } from '../constants/roles';
import { useAuth } from './useAuth';
import type { RoleName } from '../types';

export function usePermissions() {
  const { user } = useAuth();

  const hasRole = (...roles: RoleName[]) => {
    if (!user) return false;
    if (user.role === 'ADMIN') return true;
    return roles.includes(user.role);
  };

  const hasPermission = (permission: string) => {
    if (!user) return false;
    const def = ROLE_DEFINITIONS[user.role];
    return def.permissions.includes('*') || def.permissions.includes(permission);
  };

  return {
    role: user?.role ?? null,
    hasRole,
    hasPermission,
    // The backend enforces separation of duties: admins cannot approve requisitions
    canApproveRequisitions: USE_DEMO_DATA
      ? hasRole('PURCHASE_MANAGER', 'ADMIN')
      : user?.role === 'PURCHASE_MANAGER',
    canSendPurchaseOrders: hasRole('BUYER', 'ADMIN'),
    canInvoiceSales: hasRole('SALES_USER', 'FINANCE_USER', 'ADMIN'),
    canManageProduction: hasRole('PRODUCTION_PLANNER', 'ADMIN'),
    canManageSales: hasRole('SALES_USER', 'WAREHOUSE_USER', 'ADMIN'),
    canManageWarehouse: hasRole('WAREHOUSE_USER', 'ADMIN'),
    canManageQuality: hasRole('QUALITY_USER', 'ADMIN'),
    canManageFinance: hasRole('FINANCE_USER', 'ADMIN'),
    canManageProcurement: hasRole('BUYER', 'PURCHASE_MANAGER', 'ADMIN'),
  };
}
