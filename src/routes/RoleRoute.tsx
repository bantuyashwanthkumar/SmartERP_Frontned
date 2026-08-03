import type { ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';
import { usePermissions } from '../hooks/usePermissions';
import type { RoleName } from '../types';

export function RoleRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: RoleName[];
  children: ReactNode;
}) {
  const { hasRole } = usePermissions();

  if (!hasRole(...allowedRoles)) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/60 p-10 text-center">
        <ShieldAlert className="h-10 w-10 text-rose-500" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900">Access Restricted</h2>
        <p className="mt-1 max-w-md text-sm text-slate-600">
          Your current role does not have permission to open this module. Switch roles using the
          top-bar Role Switcher or contact an administrator.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
