import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bot,
  Boxes,
  ClipboardCheck,
  Factory,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageCheck,
  ReceiptIndianRupee,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Warehouse,
  X,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { USE_DEMO_DATA } from '../../api/axiosClient';
import { DEMO_CREDENTIALS, ROLE_DEFINITIONS } from '../../constants/roles';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import type { RoleName } from '../../types';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/ai-assistant', label: 'AI Assistant', icon: Bot, badge: 'HITL' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { to: '/sales', label: 'Sales Orders', icon: ShoppingCart },
      { to: '/inventory', label: 'Inventory & Master', icon: Boxes },
      { to: '/production', label: 'Production & QA', icon: Factory },
      { to: '/procurement', label: 'Procurement & Approvals', icon: Truck },
      { to: '/warehouse', label: 'Warehouse & Receipts', icon: Warehouse },
    ],
  },
  {
    label: 'Control',
    items: [
      { to: '/finance', label: 'Finance & Invoices', icon: ReceiptIndianRupee },
      { to: '/admin', label: 'Admin & Audit Log', icon: ShieldCheck },
    ],
  },
];

export function AppLayout() {
  const { user, switchDemoRole, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleRoleChange = async (role: RoleName) => {
    await switchDemoRole(role);
    notify(`Switched active role to ${ROLE_DEFINITIONS[role].label}`, 'info');
  };

  const handleResetDemo = () => {
    adminApi.resetDemoData();
    notify('Demo ERP dataset restored to initial state', 'info');
    window.location.reload();
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-200">
      <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/30">
            <PackageCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-white">SmartERP</p>
            <p className="text-[11px] text-slate-400">Manufacturing Suite</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                          : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                      }`
                    }
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge && (
                      <span className="rounded-md bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-300">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-800/80 p-4">
        <div className="rounded-xl bg-slate-900/90 p-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-bold text-indigo-300">
              {user?.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">{user?.name}</p>
              <p className="truncate text-[11px] text-slate-400">
                {user ? ROLE_DEFINITIONS[user.role].label : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700/80 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {USE_DEMO_DATA ? 'Interactive ERP Sandbox' : 'Connected to FastAPI'}
              </span>
              <span className="hidden items-center gap-1 text-xs text-slate-500 md:inline-flex">
                <ClipboardCheck className="h-3.5 w-3.5 text-slate-400" />
                Shared PostgreSQL Workflow Prototype
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {USE_DEMO_DATA && (
              <>
                <div className="flex items-center gap-1.5">
                  <label htmlFor="role-switcher" className="hidden text-xs font-medium text-slate-500 sm:inline">
                    Active Role:
                  </label>
                  <select
                    id="role-switcher"
                    value={user?.role ?? 'ADMIN'}
                    onChange={(e) => handleRoleChange(e.target.value as RoleName)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs focus:border-indigo-500 focus:outline-none"
                  >
                    {DEMO_CREDENTIALS.map((cred) => (
                      <option key={cred.role} value={cred.role}>
                        {ROLE_DEFINITIONS[cred.role].label} ({cred.name})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleResetDemo}
                  title="Reset demo ERP data"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Reset Demo</span>
                </button>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
