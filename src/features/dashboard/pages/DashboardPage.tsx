import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Factory,
  IndianRupee,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { dashboardApi } from '../../../api/dashboardApi';
import { procurementApi } from '../../../api/procurementApi';
import { productionApi } from '../../../api/productionApi';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Badge } from '../../../components/ui/Badge';
import { StatCard } from '../../../components/ui/StatCard';
import { formatCurrency, formatNumber } from '../../../utils/formatters';

export default function DashboardPage() {
  const { data: kpis } = useQuery({
    queryKey: ['dashboard-kpis'],
    queryFn: dashboardApi.getKpis,
  });

  const { data: revenueSeries = [] } = useQuery({
    queryKey: ['dashboard-revenue'],
    queryFn: dashboardApi.getRevenueSeries,
  });

  const { data: stockHealth = [] } = useQuery({
    queryKey: ['dashboard-stock-health'],
    queryFn: dashboardApi.getStockHealthSeries,
  });

  const { data: shortages = [] } = useQuery({
    queryKey: ['dashboard-shortages'],
    queryFn: dashboardApi.getShortages,
  });

  const { data: requisitions = [] } = useQuery({
    queryKey: ['purchase-requisitions'],
    queryFn: procurementApi.getRequisitions,
  });

  const { data: purchaseOrders = [] } = useQuery({
    queryKey: ['purchase-orders'],
    queryFn: procurementApi.getPurchaseOrders,
  });

  const { data: productionOrders = [] } = useQuery({
    queryKey: ['production-orders'],
    queryFn: productionApi.getProductionOrders,
  });

  const pendingApprovals = requisitions.filter((r) => r.status === 'PENDING_APPROVAL');
  const delayedPOs = purchaseOrders.filter((p) => p.is_delayed);
  const delayedProd = productionOrders.filter((p) => p.is_delayed);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Executive Operations Dashboard"
        description="Real-time visibility across sales orders, inventory risk, production bottlenecks, and supplier performance."
        actions={
          <Link
            to="/ai-assistant"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <Bot className="h-4 w-4" />
            Ask AI Assistant
          </Link>
        }
      />

      {/* Primary KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Sales Orders"
          value={kpis?.total_sales_orders ?? 0}
          subtitle={`${kpis?.delayed_customer_orders ?? 0} delayed customer order`}
          icon={ShoppingCart}
          accent="indigo"
        />
        <StatCard
          title="Pending Approvals"
          value={kpis?.pending_approvals ?? 0}
          subtitle="Purchase requisitions awaiting sign-off"
          icon={ClipboardList}
          accent="amber"
        />
        <StatCard
          title="Low-Stock Alerts"
          value={kpis?.low_stock_items ?? 0}
          subtitle="Items at or below safety stock"
          icon={AlertTriangle}
          accent="rose"
        />
        <StatCard
          title="Inventory Valuation"
          value={formatCurrency(kpis?.inventory_valuation ?? 0)}
          subtitle={`Turnover ${kpis?.inventory_turnover ?? 0}x · Supplier OTD ${kpis?.supplier_on_time_delivery_pct ?? 0}%`}
          icon={IndianRupee}
          accent="emerald"
        />
      </div>

      {/* Secondary Operational Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5">
          <div>
            <p className="text-xs font-medium text-slate-500">Open Purchase Orders</p>
            <p className="mt-0.5 text-lg font-bold text-slate-900">
              {kpis?.open_purchase_orders ?? 0}
            </p>
          </div>
          <Truck className="h-5 w-5 text-sky-500" />
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5">
          <div>
            <p className="text-xs font-medium text-slate-500">Delayed Production</p>
            <p className="mt-0.5 text-lg font-bold text-rose-600">
              {kpis?.delayed_production_orders ?? 0}
            </p>
          </div>
          <Factory className="h-5 w-5 text-rose-500" />
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5">
          <div>
            <p className="text-xs font-medium text-slate-500">Production Completion</p>
            <p className="mt-0.5 text-lg font-bold text-slate-900">
              {kpis?.production_completion_rate_pct ?? 0}%
            </p>
          </div>
          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5">
          <div>
            <p className="text-xs font-medium text-slate-500">Pending Liabilities</p>
            <p className="mt-0.5 text-lg font-bold text-slate-900">
              {formatCurrency(kpis?.pending_liabilities ?? 0)}
            </p>
          </div>
          <Boxes className="h-5 w-5 text-indigo-500" />
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Revenue vs Production Cost
              </h2>
              <p className="text-xs text-slate-500">6-month financial & output trend (INR)</p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueSeries}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  tickFormatter={(v: number) => `₹${Math.round(v / 100000)}L`}
                />
                <Tooltip formatter={(val) => formatCurrency(Number(val ?? 0))} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="sales_revenue"
                  name="Sales Revenue"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  fill="url(#revGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="production_cost"
                  name="Production Cost"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#costGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Available Stock vs Safety Stock
            </h2>
            <p className="text-xs text-slate-500">Finished goods & critical raw materials</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stockHealth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} hide />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="available" name="Available" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                <Bar
                  dataKey="safety_stock"
                  name="Safety Stock"
                  fill="#f59e0b"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Actionable Operational Panels */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Material Shortages */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Material Shortage Summary</h2>
            <Link
              to="/production"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              Production <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {shortages.length === 0 ? (
            <p className="rounded-xl bg-emerald-50 p-4 text-xs font-medium text-emerald-700">
              All scheduled production orders have sufficient raw materials.
            </p>
          ) : (
            <div className="space-y-3">
              {shortages.map((s) => (
                <div
                  key={`${s.production_order_number}-${s.material_id}`}
                  className="rounded-xl border border-rose-200 bg-rose-50/50 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-rose-700">
                      {s.production_order_number}
                    </span>
                    <Badge status="WAITING_MATERIALS" label={`Short ${formatNumber(s.shortage)} ${s.uom}`} />
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900">{s.material_name}</p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Required: {formatNumber(s.required)} · Available: {formatNumber(s.available)} ·{' '}
                    Supplier: {s.recommended_supplier} ({s.lead_time_days}d)
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Approvals */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Pending Approvals</h2>
            <Link
              to="/procurement"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              Review <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {pendingApprovals.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
              No pending purchase requisitions awaiting approval.
            </p>
          ) : (
            <div className="space-y-3">
              {pendingApprovals.map((pr) => (
                <div
                  key={pr.id}
                  className="rounded-xl border border-slate-200 p-3.5 transition hover:border-indigo-200"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-slate-900">
                      {pr.requisition_number}
                    </span>
                    <Badge status={pr.status} />
                  </div>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {pr.material_name} ({formatNumber(pr.quantity)} {pr.uom})
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Est. {formatCurrency(pr.estimated_amount)} · {pr.requested_by}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Delayed Orders */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Delayed Orders & Alerts</h2>
            <Link
              to="/procurement"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {delayedProd.map((p) => (
              <div key={p.id} className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-amber-900">
                    {p.order_number}
                  </span>
                  <Badge status="DELAYED" />
                </div>
                <p className="mt-1 text-sm font-medium text-slate-900">{p.product_name}</p>
                <p className="mt-0.5 text-xs text-slate-600">{p.delay_reason}</p>
              </div>
            ))}
            {delayedPOs.map((po) => (
              <div key={po.id} className="rounded-xl border border-rose-200 bg-rose-50/50 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-rose-900">
                    {po.po_number}
                  </span>
                  <Badge status="OVERDUE" label="PO Delayed" />
                </div>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {po.material_name} · {po.supplier_name}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Expected delivery: {po.expected_delivery}
                </p>
              </div>
            ))}
            {delayedProd.length === 0 && delayedPOs.length === 0 && (
              <p className="rounded-xl bg-emerald-50 p-4 text-xs font-medium text-emerald-700">
                No delayed production or purchase orders.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
