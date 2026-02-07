import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { History, ShieldCheck, Users } from 'lucide-react';
import { adminApi } from '../../../api/adminApi';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Badge } from '../../../components/ui/Badge';
import { Tabs } from '../../../components/ui/Tabs';
import { ROLE_DEFINITIONS } from '../../../constants/roles';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import type { RoleName } from '../../../types';
import { formatCurrency, formatDateTime } from '../../../utils/formatters';

type AdminTab = 'audit' | 'users' | 'limits';

export default function AdminPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<AdminTab>('audit');

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: adminApi.getUsers,
  });

  const { data: limits = [] } = useQuery({
    queryKey: ['approval-limits'],
    queryFn: adminApi.getApprovalLimits,
  });

  const { data: auditLogs = [] } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: adminApi.getAuditLogs,
  });

  const updateUserMutation = useMutation({
    mutationFn: ({
      userId,
      role,
      isActive,
    }: {
      userId: number;
      role: RoleName;
      isActive: boolean;
    }) => {
      if (!user) throw new Error('Not signed in');
      return adminApi.updateUser(userId, role, isActive, user);
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['audit-logs'] });
      notify(`Updated ${updated.name} (${updated.role})`);
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Administration, RBAC & Audit Trail"
        description="Manage ERP users, role permissions, approval thresholds, and inspect the immutable action audit log."
      />

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'audit', label: 'Audit Trail', count: auditLogs.length },
          { id: 'users', label: 'Users & Roles', count: users.length },
          { id: 'limits', label: 'Approval Limits', count: limits.length },
        ]}
      />

      {activeTab === 'audit' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
            <History className="h-4 w-4 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">System Audit Log</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Entity</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDateTime(log.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{log.actor_name}</p>
                      <p className="font-mono text-[11px] text-slate-400">{log.actor_role}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-indigo-700">
                      {log.action}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      {log.entity_type} ({log.entity_id})
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        status={log.source}
                        tone={log.source === 'AI_APPROVED' ? 'indigo' : 'slate'}
                      />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
            <Users className="h-4 w-4 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">ERP Users & Role Matrix</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Assigned Role</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{u.name}</p>
                      <p className="font-mono text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{u.department}</td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          updateUserMutation.mutate({
                            userId: u.id,
                            role: e.target.value as RoleName,
                            isActive: u.is_active,
                          })
                        }
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-800"
                      >
                        {(Object.keys(ROLE_DEFINITIONS) as RoleName[]).map((r) => (
                          <option key={r} value={r}>
                            {ROLE_DEFINITIONS[r].label} ({r})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() =>
                          updateUserMutation.mutate({
                            userId: u.id,
                            role: u.role,
                            isActive: !u.is_active,
                          })
                        }
                      >
                        <Badge
                          status={u.is_active ? 'APPROVED' : 'REJECTED'}
                          label={u.is_active ? 'Active' : 'Inactive'}
                        />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'limits' && (
        <div className="grid gap-4 md:grid-cols-3">
          {limits.map((lim) => (
            <div key={lim.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-indigo-600">
                  {lim.document_type}
                </span>
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-lg font-bold text-slate-900">
                Up to {formatCurrency(lim.max_amount)}
              </p>
              <p className="mt-1 text-xs text-slate-500">Approving Role: {lim.role}</p>
              <p className="mt-2 text-xs font-medium text-slate-700">
                Dual Approval: {lim.requires_dual_approval ? 'Required' : 'Single Sign-Off'}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
