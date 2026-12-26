import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { ArrowRight, Bot, Factory, Lock, Mail, PackageCheck, ShieldCheck } from 'lucide-react';
import { USE_DEMO_DATA } from '../../../api/axiosClient';
import { DEMO_CREDENTIALS, ROLE_DEFINITIONS } from '../../../constants/roles';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';

// Seeded accounts have well-known passwords, so production builds only offer them
// when explicitly built with VITE_SHOW_DEMO_ACCOUNTS=true (local or demo use)
const SHOW_DEMO_ACCOUNTS =
  USE_DEMO_DATA ||
  import.meta.env.DEV ||
  import.meta.env.VITE_SHOW_DEMO_ACCOUNTS === 'true';

const loginSchema = z.object({
  email: z.string().email('Enter a valid work email'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: SHOW_DEMO_ACCOUNTS ? 'admin@smarterp.com' : '',
      password: SHOW_DEMO_ACCOUNTS ? 'Admin@123' : '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setErrorMsg(null);
    try {
      await login(values);
      notify('Welcome back to SmartERP');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign-in failed');
    }
  };

  const quickLogin = async (email: string, password: string) => {
    setValue('email', email);
    setValue('password', password);
    setErrorMsg(null);
    try {
      await login({ email, password });
      notify(`Signed in as ${email}`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign-in failed');
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Left Hero Panel */}
      <div className="relative flex flex-col justify-between bg-slate-950 p-8 text-white lg:col-span-5 lg:p-12">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-600/30">
              <PackageCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight">SmartERP</span>
              <p className="text-xs text-slate-400">AI-Assisted Manufacturing ERP</p>
            </div>
          </div>

          <h1 className="mt-10 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            One connected platform from customer order to shop floor.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Unify Sales, Inventory, Production BOMs, Procurement Approvals, Warehouse Receipts,
            Finance, and Human-in-the-Loop AI decision support.
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <Factory className="mt-0.5 h-5 w-5 shrink-0 text-indigo-400" />
              <div>
                <p className="text-sm font-semibold">End-to-End MRP Workflow</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Detect BOM shortages automatically, route PR approvals, and track goods receipts.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <Bot className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <p className="text-sm font-semibold">Human-in-the-Loop AI</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  AI explains bottlenecks and proposes actions — every execution requires human approval.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <p className="text-sm font-semibold">Role-Based Access & Audit Trail</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  8 manufacturing roles with approval controls and complete audit logging.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-8 text-xs text-slate-500">
          React + TypeScript + Vite · Ready for FastAPI + PostgreSQL backend
        </p>
      </div>

      {/* Right Login & Demo Credentials */}
      <div className="flex flex-col justify-center bg-slate-50 px-6 py-10 sm:px-12 lg:col-span-7">
        <div className="mx-auto w-full max-w-xl">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">Sign in to SmartERP</h2>
            <p className="mt-1 text-sm text-slate-500">
              {SHOW_DEMO_ACCOUNTS
                ? 'Use your ERP credentials or click any demo role below to explore.'
                : 'Use your ERP credentials.'}
            </p>

            {errorMsg && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    {...register('email')}
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    placeholder="admin@smarterp.com"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    {...register('password')}
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    placeholder="••••••••"
                  />
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
              >
                {isSubmitting ? 'Signing in...' : 'Sign In'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Quick Demo Accounts */}
          {SHOW_DEMO_ACCOUNTS && (
            <div className="mt-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                One-Click Demo Roles
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {DEMO_CREDENTIALS.map((cred) => (
                  <button
                    key={cred.email}
                    type="button"
                    onClick={() => quickLogin(cred.email, cred.password)}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left transition hover:border-indigo-300 hover:bg-indigo-50/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {ROLE_DEFINITIONS[cred.role].label}
                      </p>
                      <p className="truncate font-mono text-[11px] text-slate-500">{cred.email}</p>
                    </div>
                    <span className="ml-2 shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                      Sign in
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
