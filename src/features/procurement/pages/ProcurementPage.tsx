import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Plus, ShoppingCart, Star, Truck, X } from 'lucide-react';
import { inventoryApi } from '../../../api/inventoryApi';
import { procurementApi } from '../../../api/procurementApi';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Badge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import { Tabs } from '../../../components/ui/Tabs';
import { useAuth } from '../../../hooks/useAuth';
import { usePermissions } from '../../../hooks/usePermissions';
import { useToast } from '../../../hooks/useToast';
import { formatCurrency, formatDate, formatNumber } from '../../../utils/formatters';

type ProcTab = 'requisitions' | 'orders' | 'suppliers';

export default function ProcurementPage() {
  const { user } = useAuth();
  const { canApproveRequisitions, canManageProcurement, canSendPurchaseOrders } = usePermissions();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<ProcTab>('requisitions');
  const [newPrOpen, setNewPrOpen] = useState(false);
  const [selectedMaterialId, setMaterialId] = useState<number | null>(null);
  const [prQuantity, setPrQuantity] = useState(600);
  const [prReason, setPrReason] = useState('Replenish stock for production');

  const { data: requisitions = [] } = useQuery({
    queryKey: ['purchase-requisitions'],
    queryFn: procurementApi.getRequisitions,
  });

  const { data: purchaseOrders = [] } = useQuery({
    queryKey: ['purchase-orders'],
    queryFn: procurementApi.getPurchaseOrders,
  });

  const { data: suppliers = [] } = useQuery({
    queryKey: ['suppliers'],
    queryFn: procurementApi.getSuppliers,
  });

  const { data: rawMaterials = [] } = useQuery({
    queryKey: ['raw-materials'],
    queryFn: inventoryApi.getRawMaterials,
  });
  const materialId = selectedMaterialId ?? rawMaterials[0]?.id;

  const createPrMutation = useMutation({
    mutationFn: () => {
      if (!user) throw new Error('Not signed in');
      if (materialId === undefined) throw new Error('Select a raw material');
      return procurementApi.createRequisition(materialId, prQuantity, prReason, undefined, user);
    },
    onSuccess: (pr) => {
      queryClient.invalidateQueries({ queryKey: ['purchase-requisitions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
      notify(`Created ${pr.requisition_number}`);
      setNewPrOpen(false);
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  const reviewMutation = useMutation({
    mutationFn: ({
      reqId,
      decision,
    }: {
      reqId: number;
      decision: 'APPROVED' | 'REJECTED';
    }) => {
      if (!user) throw new Error('Not signed in');
      return procurementApi.reviewRequisition(
        reqId,
        decision,
        decision === 'APPROVED' ? 'Approved by Purchase Manager' : 'Rejected after review',
        user
      );
    },
    onSuccess: (pr) => {
      queryClient.invalidateQueries({ queryKey: ['purchase-requisitions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
      notify(`${pr.requisition_number} ${pr.status.toLowerCase()}`);
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  const convertMutation = useMutation({
    mutationFn: ({ reqId, supplierId }: { reqId: number; supplierId: number }) => {
      if (!user) throw new Error('Not signed in');
      return procurementApi.convertToPo(reqId, supplierId, user);
    },
    onSuccess: (po) => {
      queryClient.invalidateQueries({ queryKey: ['purchase-requisitions'] });
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
      notify(
        po.status === 'DRAFT'
          ? `Created draft ${po.po_number} — a buyer needs to send it to ${po.supplier_name}`
          : `Converted to ${po.po_number} and sent to ${po.supplier_name}`
      );
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  const sendPoMutation = useMutation({
    mutationFn: (poId: number) => procurementApi.sendPurchaseOrder(poId),
    onSuccess: (po) => {
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
      notify(`Sent ${po.po_number} to ${po.supplier_name}`);
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  const pendingCount = requisitions.filter((r) => r.status === 'PENDING_APPROVAL').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Procurement & Approvals"
        description="Manage purchase requisitions, approval workflows, supplier purchase orders, and delivery performance."
        actions={
          <button
            type="button"
            onClick={() => setNewPrOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Requisition
          </button>
        }
      />

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'requisitions', label: 'Purchase Requisitions', count: pendingCount || requisitions.length },
          { id: 'orders', label: 'Purchase Orders', count: purchaseOrders.length },
          { id: 'suppliers', label: 'Suppliers', count: suppliers.length },
        ]}
      />

      {activeTab === 'requisitions' && (
        <div className="space-y-4">
          {requisitions.map((pr) => {
            const preferredMaterial = rawMaterials.find((m) => m.id === pr.material_id);
            const defaultSupplierId = preferredMaterial?.preferred_supplier_id ?? suppliers[0]?.id ?? 1;
            return (
              <div
                key={pr.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-indigo-700">
                        {pr.requisition_number}
                      </span>
                      <Badge status={pr.status} />
                      {pr.production_order_number && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
                          {pr.production_order_number}
                        </span>
                      )}
                      {pr.created_by_ai && <Badge status="QUALITY_CHECK" label="AI Recommended" />}
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-slate-900">
                      {pr.material_name} — {formatNumber(pr.quantity)} {pr.uom}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Requested by {pr.requested_by} · Required by {formatDate(pr.required_date)}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">{pr.reason}</p>
                    {pr.approved_by && (
                      <p className="mt-1 text-xs text-emerald-700">
                        Reviewed by {pr.approved_by}: “{pr.approver_comment}”
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-3">
                    <div className="text-right">
                      <p className="text-xs text-slate-400">Estimated Value</p>
                      <p className="text-lg font-bold text-slate-900">
                        {formatCurrency(pr.estimated_amount)}
                      </p>
                    </div>

                    {pr.status === 'PENDING_APPROVAL' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={!canApproveRequisitions}
                          onClick={() => reviewMutation.mutate({ reqId: pr.id, decision: 'APPROVED' })}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {canApproveRequisitions ? 'Approve' : 'Manager Role Needed'}
                        </button>
                        <button
                          type="button"
                          disabled={!canApproveRequisitions}
                          onClick={() => reviewMutation.mutate({ reqId: pr.id, decision: 'REJECTED' })}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    )}

                    {pr.status === 'APPROVED' && (
                      <button
                        type="button"
                        disabled={!canManageProcurement}
                        onClick={() =>
                          convertMutation.mutate({ reqId: pr.id, supplierId: defaultSupplierId })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        Convert to Purchase Order
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">PO #</th>
                  <th className="px-4 py-3">Supplier</th>
                  <th className="px-4 py-3">Material</th>
                  <th className="px-4 py-3 text-right">Quantity</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3">Expected</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {purchaseOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-indigo-700">
                      {po.po_number}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">{po.supplier_name}</td>
                    <td className="px-4 py-3 text-slate-700">{po.material_name}</td>
                    <td className="px-4 py-3 text-right font-medium">
                      {formatNumber(po.quantity)} {po.uom}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {formatCurrency(po.total_amount)}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {formatDate(po.expected_delivery)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Badge status={po.status} />
                        {po.is_delayed && <Badge status="DELAYED" label="Late" />}
                        {po.status === 'DRAFT' && canSendPurchaseOrders && (
                          <button
                            type="button"
                            disabled={sendPoMutation.isPending}
                            onClick={() => sendPoMutation.mutate(po.id)}
                            className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                          >
                            Send
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'suppliers' && (
        <div className="grid gap-4 md:grid-cols-3">
          {suppliers.map((sup) => (
            <div key={sup.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-xs font-semibold text-indigo-600">{sup.code}</span>
                  <h3 className="mt-1 text-base font-bold text-slate-900">{sup.name}</h3>
                  <p className="text-xs text-slate-500">{sup.contact_person}</p>
                </div>
                {sup.rating !== undefined && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {sup.rating}
                  </span>
                )}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                <div>
                  <p className="text-slate-400">Lead Time</p>
                  <p className="font-bold text-slate-900">{sup.lead_time_days} days</p>
                </div>
                <div>
                  <p className="text-slate-400">On-Time Delivery</p>
                  <p className="font-bold text-emerald-700">{sup.on_time_delivery_pct}%</p>
                </div>
              </div>
              {sup.supplied_materials.length > 0 && (
                <p className="mt-3 text-xs text-slate-500">
                  Supplies: {sup.supplied_materials.join(', ')}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={newPrOpen}
        onClose={() => setNewPrOpen(false)}
        title="Create Purchase Requisition"
        subtitle="Submits a new requisition for Purchase Manager approval."
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Raw Material</label>
            <select
              value={materialId}
              onChange={(e) => setMaterialId(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              {rawMaterials.map((rm) => (
                <option key={rm.id} value={rm.id}>
                  {rm.name} ({formatCurrency(rm.unit_cost)} / {rm.uom})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Quantity</label>
            <input
              type="number"
              min={1}
              value={prQuantity}
              onChange={(e) => setPrQuantity(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Reason</label>
            <input
              type="text"
              value={prReason}
              onChange={(e) => setPrReason(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setNewPrOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => createPrMutation.mutate()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Truck className="h-4 w-4" /> Submit Requisition
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
