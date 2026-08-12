import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PackageCheck, PackagePlus, Truck } from 'lucide-react';
import { inventoryApi } from '../../../api/inventoryApi';
import { procurementApi } from '../../../api/procurementApi';
import { salesApi } from '../../../api/salesApi';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Badge } from '../../../components/ui/Badge';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { formatDateTime, formatNumber } from '../../../utils/formatters';

export default function WarehousePage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();

  const { data: purchaseOrders = [] } = useQuery({
    queryKey: ['purchase-orders'],
    queryFn: procurementApi.getPurchaseOrders,
  });

  const { data: goodsReceipts = [] } = useQuery({
    queryKey: ['goods-receipts'],
    queryFn: procurementApi.getGoodsReceipts,
  });

  const { data: salesOrders = [] } = useQuery({
    queryKey: ['sales-orders'],
    queryFn: salesApi.getSalesOrders,
  });

  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: inventoryApi.getWarehouses,
  });

  const receiveMutation = useMutation({
    mutationFn: (poId: number) => {
      if (!user) throw new Error('Not signed in');
      return procurementApi.receiveGoods(poId, warehouses[0]?.id ?? 1, user);
    },
    onSuccess: (gr) => {
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
      queryClient.invalidateQueries({ queryKey: ['goods-receipts'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['production-orders'] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
      notify(`Recorded ${gr.receipt_number} — inventory & supplier invoice updated`);
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  const shipMutation = useMutation({
    mutationFn: (orderId: number) => {
      if (!user) throw new Error('Not signed in');
      return salesApi.shipAndInvoice(orderId, user);
    },
    onSuccess: (so) => {
      queryClient.invalidateQueries({ queryKey: ['sales-orders'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      notify(`${so.order_number} picked, packed & shipped`);
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  const openPos = purchaseOrders.filter((po) => po.status !== 'RECEIVED');
  const dispatchQueue = salesOrders.filter(
    (so) => so.status === 'READY_TO_SHIP' || so.status === 'ALLOCATED'
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Warehouse & Goods Receipts"
        description="Receive incoming supplier shipments against purchase orders, update bin stock, and pick/pack outbound customer orders."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Inbound PO Receiving */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Inbound Purchase Orders
              </h2>
              <p className="text-xs text-slate-500">
                Record goods receipt to automatically increment stock & unblock production.
              </p>
            </div>
            <PackagePlus className="h-5 w-5 text-indigo-600" />
          </div>

          {openPos.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
              All open purchase orders have been received.
            </p>
          ) : (
            <div className="space-y-3">
              {openPos.map((po) => (
                <div
                  key={po.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-700">
                        {po.po_number}
                      </span>
                      <Badge status={po.status} />
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {po.material_name} ({formatNumber(po.quantity)} {po.uom})
                    </p>
                    <p className="text-xs text-slate-500">
                      Supplier: {po.supplier_name} · Expected {po.expected_delivery}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => receiveMutation.mutate(po.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <PackageCheck className="h-3.5 w-3.5" />
                    Record Goods Receipt
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Outbound Pick & Pack Queue */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Outbound Pick & Pack Queue</h2>
              <p className="text-xs text-slate-500">
                Allocated customer sales orders ready for dispatch.
              </p>
            </div>
            <Truck className="h-5 w-5 text-emerald-600" />
          </div>

          {dispatchQueue.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
              No sales orders currently queued for shipping.
            </p>
          ) : (
            <div className="space-y-3">
              {dispatchQueue.map((so) => (
                <div
                  key={so.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-700">
                        {so.order_number}
                      </span>
                      <Badge status={so.status} />
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{so.customer_name}</p>
                    <p className="text-xs text-slate-500">
                      {so.lines.map((l) => `${l.product_name} × ${l.quantity}`).join(', ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => shipMutation.mutate(so.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <Truck className="h-3.5 w-3.5" />
                    Pick, Pack & Ship
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Goods Receipt History */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">Goods Receipt History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">GR #</th>
                <th className="px-4 py-3">PO #</th>
                <th className="px-4 py-3">Supplier</th>
                <th className="px-4 py-3">Material</th>
                <th className="px-4 py-3 text-right">Received Qty</th>
                <th className="px-4 py-3">Warehouse</th>
                <th className="px-4 py-3">Received At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {goodsReceipts.map((gr) => (
                <tr key={gr.id}>
                  <td className="px-4 py-3 font-mono text-xs font-bold text-emerald-700">
                    {gr.receipt_number}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">{gr.po_number}</td>
                  <td className="px-4 py-3 text-slate-800">{gr.supplier_name}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{gr.material_name}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatNumber(gr.received_quantity)} {gr.uom}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{gr.warehouse_name}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {formatDateTime(gr.received_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
