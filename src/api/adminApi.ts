import axiosClient, { fetchList, USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import { toAuditLog, toUser, type ApiAuditLog, type ApiUser } from './backendMappers';
import type { ApprovalLimit, AuditLog, RoleName, User } from '../types';

export const adminApi = {
  async getUsers(): Promise<User[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().users];
    return (await fetchList<ApiUser>('users')).map(toUser);
  },

  async updateUser(
    userId: number,
    role: RoleName,
    isActive: boolean,
    actor: User
  ): Promise<User> {
    if (USE_DEMO_DATA) return demoStore.updateUserRole(userId, role, isActive, actor);
    const { data } = await axiosClient.put<ApiUser>(`/api/v1/users/${userId}`, {
      role,
      is_active: isActive,
    });
    return toUser(data);
  },

  async getApprovalLimits(): Promise<ApprovalLimit[]> {
    // The backend has no approval-limit configuration yet
    if (!USE_DEMO_DATA) return [];
    return [...demoStore.getState().approvalLimits];
  },

  async getAuditLogs(): Promise<AuditLog[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().auditLogs];
    const [logs, users] = await Promise.all([
      fetchList<ApiAuditLog>('audit-logs'),
      adminApi.getUsers(),
    ]);
    return logs.map((log) => toAuditLog(log, users));
  },

  resetDemoData(): void {
    demoStore.reset();
  },
};
