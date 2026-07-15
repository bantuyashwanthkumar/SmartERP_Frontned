import axiosClient, { USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import type { ApprovalLimit, AuditLog, RoleName, User } from '../types';

export const adminApi = {
  async getUsers(): Promise<User[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().users];
    const { data } = await axiosClient.get<User[]>('/api/v1/users');
    return data;
  },

  async updateUser(
    userId: number,
    role: RoleName,
    isActive: boolean,
    actor: User
  ): Promise<User> {
    if (USE_DEMO_DATA) return demoStore.updateUserRole(userId, role, isActive, actor);
    const { data } = await axiosClient.put<User>(`/api/v1/users/${userId}`, {
      role,
      is_active: isActive,
    });
    return data;
  },

  async getApprovalLimits(): Promise<ApprovalLimit[]> {
    return [...demoStore.getState().approvalLimits];
  },

  async getAuditLogs(): Promise<AuditLog[]> {
    return [...demoStore.getState().auditLogs];
  },

  resetDemoData(): void {
    demoStore.reset();
  },
};
