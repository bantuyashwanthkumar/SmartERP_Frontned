import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, ClipboardCheck, Factory, Layers, Play, Plus, ShoppingBag, Wrench } from 'lucide-react';
import { inventoryApi } from '../../../api/inventoryApi';
import { procurementApi } from '../../../api/procurementApi';
import { productionApi } from '../../../api/productionApi';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Badge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import { Tabs } from '../../../components/ui/Tabs';
import { useAuth } from '../../../hooks/useAuth';
import { usePermissions } from '../../../hooks/usePermissions';
import { useToast } from '../../../hooks/useToast';
import { formatDate, formatDateTime, formatNumber } from '../../../utils/formatters';

type ProdTab = 'orders' | 'bom' | 'work-orders' | 'quality';

export default function ProductionPage() {
  const { user } = useAuth();
  const { canManageQuality } = usePermissions();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<ProdTab>('orders');
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedProductId, setProductId] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(100);
  const [salesRef, setSalesRef] = useState('');

  const { data: productionOrders = [] } = useQuery({
    queryKey: ['production-orders'],
    queryFn: productionApi.getProductionOrders,
  });

  const { data: boms = [] } = useQuery({
    queryKey: ['boms'],
    queryFn: productionApi.getBoms,
  });

  const { data: workOrders = [] } = useQuery({
    queryKey: ['work-orders'],
    queryFn: productionApi.getWorkOrders,
  });

  const { data: qualityChecks = [] } = useQuery({
    queryKey: ['quality-checks'],
    queryFn: productionApi.getQualityChecks,
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: inventoryApi.getProducts,
  });
  const productId = selectedProductId ?? products[0]?.id;

  const createMutation = useMutation({
    mutationFn: () => {
      if (!user) throw new Error('Not signed in');
      if (productId === undefined) throw new Error('Select a product');
      return productionApi.createProductionOrder(productId, quantity, salesRef || undefined, user);
    },
    onSuccess: (po) => {
      queryClient.invalidateQueries({ queryKey: ['production-orders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
      notify(`Created production order ${po.order_number}`);
      setCreateOpen(false);
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  const releaseMutation = useMutation({
    mutationFn: (prodId: number) => {
      if (!user) throw new Error('Not signed in');
      return productionApi.releaseAndIssue(prodId, user);
    },
    onSuccess: (po) => {
      queryClient.invalidateQueries({ queryKey: ['production-orders'] });
      queryClient.invalidateQueries({ queryKey: ['quality-checks'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
      notify(`${po.order_number} released, materials issued, and queued for QA`);
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  const createPrMutation = useMutation({
    mutationFn: ({
      materialId,
      qty,
      orderNumber,
    }: {
      materialId: number;
      qty: number;
      orderNumber: string;
    }) => {
      if (!user) throw new Error('Not signed in');
      return procurementApi.createRequisition(
        materialId,
        qty,
        `Material shortage for ${orderNumber}`,
        orderNumber,
        user
      );
    },
    onSuccess: (pr) => {
      queryClient.invalidateQueries({ queryKey: ['purchase-requisitions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
      notify(`Created purchase requisition ${pr.requisition_number}`);
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  const passQcMutation = useMutation({
    mutationFn: (qcId: number) => {
      if (!user) throw new Error('Not signed in');
      return productionApi.passQualityCheck(qcId, user);
    },
    onSuccess: (qc) => {
      queryClient.invalidateQueries({ queryKey: ['quality-checks'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
      queryClient.invalidateQueries({ queryKey: ['production-orders'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
      notify(`QA ${qc.check_number} passed — finished goods added to inventory`);
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Production, BOM & Quality"
        description="Plan manufacturing orders, inspect Bill of Materials availability, issue raw materials, and complete quality sign-off."
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Production Order
          </button>
        }
      />

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'orders', label: 'Production Orders', count: productionOrders.length },
          { id: 'bom', label: 'Bills of Materials', count: boms.length },
          { id: 'work-orders', label: 'Work Orders', count: workOrders.length },
          { id: 'quality', label: 'Quality Checks', count: qualityChecks.length },
        ]}
      />

      {activeTab === 'orders' && (
        <div className="space-y-4">
          {productionOrders.map((po) => {
            const hasShortage = po.materials.some((m) => m.shortage_quantity > 0);
            return (
              <div
                key={po.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-indigo-700">
                        {po.order_number}
                      </span>
                      <Badge status={po.status} />
                      {po.sales_order_number && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
                          Linked: {po.sales_order_number}
                        </span>
                      )}
                      {po.is_delayed && <Badge status="DELAYED" />}
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-slate-900">
                      {po.product_name} — {formatNumber(po.quantity)} units
                    </h3>
                    <p className="text-xs text-slate-500">
                      Schedule: {formatDate(po.scheduled_start)} → {formatDate(po.scheduled_end)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {!po.materials_issued && po.status !== 'COMPLETED' && (
                      <button
                        type="button"
                        onClick={() => releaseMutation.mutate(po.id)}
                        disabled={hasShortage}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Release & Issue Materials
                      </button>
                    )}
                    {po.status === 'COMPLETED' && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" /> Completed & Stocked
                      </span>
                    )}
                  </div>
                </div>

                {po.delay_reason && (
                  <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800">
                    Bottleneck: {po.delay_reason}
                  </p>
                )}

                <div className="mt-4 overflow-hidden rounded-xl border border-slate-100 bg-slate-50/70">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200/70 text-slate-500">
                      <tr>
                        <th className="px-3.5 py-2">BOM Material</th>
                        <th className="px-3.5 py-2 text-right">Required</th>
                        <th className="px-3.5 py-2 text-right">Available</th>
                        <th className="px-3.5 py-2 text-right">Shortage</th>
                        <th className="px-3.5 py-2 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {po.materials.map((mat) => (
                        <tr key={mat.material_id}>
                          <td className="px-3.5 py-2.5 font-medium text-slate-900">
                            {mat.material_name}{' '}
                            <span className="font-mono text-slate-400">({mat.material_sku})</span>
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-medium">
                            {formatNumber(mat.required_quantity)} {mat.uom}
                          </td>
                          <td className="px-3.5 py-2.5 text-right">
                            {formatNumber(mat.available_quantity)} {mat.uom}
                          </td>
                          <td className="px-3.5 py-2.5 text-right">
                            {mat.shortage_quantity > 0 && !po.materials_issued ? (
                              <span className="font-bold text-rose-600">
                                {formatNumber(mat.shortage_quantity)} {mat.uom}
                              </span>
                            ) : (
                              <span className="font-medium text-emerald-700">0</span>
                            )}
                          </td>
                          <td className="px-3.5 py-2.5 text-right">
                            {mat.shortage_quantity > 0 && !po.materials_issued ? (
                              <button
                                type="button"
                                onClick={() =>
                                  createPrMutation.mutate({
                                    materialId: mat.material_id,
                                    qty: mat.shortage_quantity,
                                    orderNumber: po.order_number,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100"
                              >
                                <ShoppingBag className="h-3 w-3" />
                                Request PR ({mat.shortage_quantity})
                              </button>
                            ) : (
                              <span className="text-slate-400">Ready</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'bom' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Finished Product</th>
                  <th className="px-4 py-3">Raw Material</th>
                  <th className="px-4 py-3 text-right">Qty / Unit</th>
                  <th className="px-4 py-3 text-right">Machine Hrs / 100</th>
                  <th className="px-4 py-3 text-right">Labor Hrs / 100</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {boms.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      <div className="flex items-center gap-2">
                        <Layers className="h-4 w-4 text-indigo-500" />
                        {b.product_name}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-slate-800">{b.material_name}</span>{' '}
                      <span className="font-mono text-xs text-slate-400">({b.material_sku})</span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {b.quantity_per_unit} {b.uom}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">{b.machine_hours_per_100 === undefined ? '—' : `${b.machine_hours_per_100}h`}</td>
                    <td className="px-4 py-3 text-right text-slate-600">{b.labor_hours_per_100 === undefined ? '—' : `${b.labor_hours_per_100}h`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'work-orders' && (
        <div className="grid gap-4 md:grid-cols-2">
          {workOrders.map((wo) => (
            <div key={wo.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-indigo-700">
                  {wo.work_order_number} · {wo.production_order_number}
                </span>
                <Badge status={wo.status} />
              </div>
              <h3 className="mt-2 font-semibold text-slate-900">{wo.product_name}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                <Wrench className="h-3.5 w-3.5 text-slate-400" />
                {[wo.work_center, wo.assigned_team].filter(Boolean).join(' · ')}
              </p>
              {wo.estimated_hours !== undefined && (
                <p className="mt-3 text-xs text-slate-500">
                  Estimated: <strong>{wo.estimated_hours}h</strong> · Actual:{' '}
                  <strong>{wo.actual_hours}h</strong>
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === 'quality' && (
        <div className="space-y-4">
          {qualityChecks.map((qc) => (
            <div
              key={qc.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-indigo-700">
                    {qc.check_number}
                  </span>
                  <Badge status={qc.status} />
                  <span className="font-mono text-xs text-slate-500">
                    {qc.production_order_number}
                  </span>
                </div>
                <h3 className="mt-1.5 font-semibold text-slate-900">
                  {qc.product_name} ({formatNumber(qc.inspected_quantity)} units)
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Inspector: {qc.inspector_name} · {qc.notes} · {formatDateTime(qc.checked_at)}
                </p>
              </div>
              {qc.status === 'PENDING' && (
                <button
                  type="button"
                  disabled={!canManageQuality}
                  onClick={() => passQcMutation.mutate(qc.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                >
                  <ClipboardCheck className="h-4 w-4" />
                  {canManageQuality
                    ? 'Pass QA & Add to Inventory'
                    : 'Quality / Admin Role Required'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Plan Production Order"
        subtitle="Automatically calculates required BOM raw materials and checks warehouse stock."
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Product</label>
            <select
              value={productId}
              onChange={(e) => setProductId(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Batch Quantity
            </label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Linked Sales Order (Optional)
            </label>
            <input
              type="text"
              value={salesRef}
              onChange={(e) => setSalesRef(e.target.value)}
              placeholder="e.g. SO-501"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => createMutation.mutate()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Factory className="h-4 w-4" /> Create Order
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
