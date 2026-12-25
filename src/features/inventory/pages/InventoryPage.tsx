import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Boxes, Search, SlidersHorizontal, Warehouse as WarehouseIcon } from 'lucide-react';
import { inventoryApi } from '../../../api/inventoryApi';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Badge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import { Tabs } from '../../../components/ui/Tabs';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import type { InventoryItem } from '../../../types';
import { formatCurrency, formatDateTime, formatNumber } from '../../../utils/formatters';

type InvTab = 'stock' | 'transactions' | 'master' | 'warehouses';

export default function InventoryPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<InvTab>('stock');
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'PRODUCT' | 'RAW_MATERIAL' | 'LOW_STOCK'>('ALL');
  const [adjustItem, setAdjustItem] = useState<InventoryItem | null>(null);
  const [delta, setDelta] = useState<number>(100);
  const [reason, setReason] = useState('Cycle count reconciliation');

  const { data: inventory = [] } = useQuery({
    queryKey: ['inventory'],
    queryFn: inventoryApi.getInventory,
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ['inventory-transactions'],
    queryFn: inventoryApi.getTransactions,
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: inventoryApi.getProducts,
  });

  const { data: rawMaterials = [] } = useQuery({
    queryKey: ['raw-materials'],
    queryFn: inventoryApi.getRawMaterials,
  });

  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: inventoryApi.getWarehouses,
  });

  const adjustMutation = useMutation({
    mutationFn: () => {
      if (!adjustItem || !user) throw new Error('Missing selection');
      return inventoryApi.adjustStock(adjustItem.id, delta, reason, user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['inventory-transactions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
      queryClient.invalidateQueries({ queryKey: ['production-orders'] });
      notify('Inventory adjusted and transaction logged');
      setAdjustItem(null);
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  const filteredStock = inventory.filter((item) => {
    const matchesSearch =
      item.item_name.toLowerCase().includes(search.toLowerCase()) ||
      item.item_sku.toLowerCase().includes(search.toLowerCase()) ||
      item.warehouse_name.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (filterType === 'LOW_STOCK') return item.available_quantity <= item.safety_stock;
    if (filterType === 'ALL') return true;
    return item.item_type === filterType;
  });

  const lowStockCount = inventory.filter((i) => i.available_quantity <= i.safety_stock).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory & Master Data"
        description="Track finished goods and raw materials across warehouse locations, safety thresholds, and movement history."
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Tabs
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: 'stock', label: 'Stock Levels', count: inventory.length },
            { id: 'transactions', label: 'Movement Ledger', count: transactions.length },
            { id: 'master', label: 'Products & Materials', count: products.length + rawMaterials.length },
            { id: 'warehouses', label: 'Warehouses', count: warehouses.length },
          ]}
        />
      </div>

      {activeTab === 'stock' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4">
            <div className="relative min-w-[240px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search SKU, item name, or warehouse..."
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(['ALL', 'PRODUCT', 'RAW_MATERIAL', 'LOW_STOCK'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilterType(f)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    filterType === f
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {f === 'ALL'
                    ? 'All Items'
                    : f === 'PRODUCT'
                      ? 'Finished Goods'
                      : f === 'RAW_MATERIAL'
                        ? 'Raw Materials'
                        : `Low Stock (${lowStockCount})`}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">SKU / Item</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Warehouse / Bin</th>
                    <th className="px-4 py-3 text-right">On Hand</th>
                    <th className="px-4 py-3 text-right">Reserved</th>
                    <th className="px-4 py-3 text-right">Available</th>
                    <th className="px-4 py-3">Health</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStock.map((item) => {
                    const isLow = item.available_quantity <= item.safety_stock;
                    const isReorder =
                      !isLow && item.available_quantity <= item.reorder_point;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80">
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-slate-900">{item.item_name}</p>
                          <p className="font-mono text-xs text-slate-500">{item.item_sku}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            status={item.item_type}
                            label={item.item_type === 'PRODUCT' ? 'Finished' : 'Raw Material'}
                            tone={item.item_type === 'PRODUCT' ? 'indigo' : 'slate'}
                          />
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-slate-800">{item.warehouse_name}</p>
                          <p className="font-mono text-xs text-slate-400">{item.bin_location}</p>
                        </td>
                        <td className="px-4 py-3.5 text-right font-medium text-slate-900">
                          {formatNumber(item.on_hand_quantity)} {item.uom}
                        </td>
                        <td className="px-4 py-3.5 text-right text-slate-600">
                          {formatNumber(item.reserved_quantity)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
                          {formatNumber(item.available_quantity)} {item.uom}
                        </td>
                        <td className="px-4 py-3.5">
                          {isLow ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
                              <AlertTriangle className="h-3 w-3" /> Low Stock
                            </span>
                          ) : isReorder ? (
                            <Badge status="PENDING" label="Reorder Soon" />
                          ) : (
                            <Badge status="APPROVED" label="Healthy" />
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setAdjustItem(item);
                              setDelta(100);
                              setReason('Stock replenishment adjustment');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            Adjust
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'transactions' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Ref</th>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-right">Change</th>
                  <th className="px-4 py-3 text-right">Balance</th>
                  <th className="px-4 py-3">By</th>
                  <th className="px-4 py-3">Notes / Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-indigo-700">
                      {tx.reference_number}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{tx.item_name}</p>
                      <p className="text-xs text-slate-500">{tx.warehouse_name}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        status={tx.transaction_type}
                        tone={tx.quantity_change >= 0 ? 'emerald' : 'amber'}
                      />
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-mono font-semibold ${
                        tx.quantity_change >= 0 ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {tx.quantity_change >= 0 ? `+${tx.quantity_change}` : tx.quantity_change}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900">
                      {tx.balance_after === undefined ? '—' : formatNumber(tx.balance_after)}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{tx.performed_by ?? '—'}</td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-slate-700">{tx.notes}</p>
                      <p className="text-[11px] text-slate-400">{formatDateTime(tx.created_at)}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'master' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
              <Boxes className="h-4 w-4 text-indigo-600" />
              <h2 className="text-base font-semibold text-slate-900">Finished Products</h2>
            </div>
            <div className="space-y-3">
              {products.map((p) => (
                <div key={p.id} className="rounded-xl border border-slate-200 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-indigo-600">{p.sku}</span>
                    <span className="text-sm font-bold text-slate-900">
                      {formatCurrency(p.unit_price)}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold text-slate-900">{p.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {p.category} · Safety Stock: {p.safety_stock} {p.uom} · Reorder: {p.reorder_point}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
              <Boxes className="h-4 w-4 text-emerald-600" />
              <h2 className="text-base font-semibold text-slate-900">Raw Materials</h2>
            </div>
            <div className="space-y-3">
              {rawMaterials.map((rm) => (
                <div key={rm.id} className="rounded-xl border border-slate-200 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-emerald-700">
                      {rm.sku}
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {formatCurrency(rm.unit_cost)} / {rm.uom}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold text-slate-900">{rm.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {rm.preferred_supplier_name &&
                      `Preferred: ${rm.preferred_supplier_name} (${rm.lead_time_days}d lead) · `}
                    Safety:{' '}
                    {rm.safety_stock} {rm.uom}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'warehouses' && (
        <div className="grid gap-4 md:grid-cols-2">
          {warehouses.map((wh) => (
            <div key={wh.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-xs font-semibold text-indigo-600">{wh.code}</span>
                  <h3 className="mt-1 text-base font-bold text-slate-900">{wh.name}</h3>
                  <p className="text-xs text-slate-500">{wh.location}</p>
                </div>
                <WarehouseIcon className="h-5 w-5 text-slate-400" />
              </div>
              <div className="mt-4">
                {wh.capacity_utilization !== undefined && (
                  <>
                    <div className="flex justify-between text-xs font-medium text-slate-600">
                      <span>Capacity Utilization</span>
                      <span>{wh.capacity_utilization}%</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: `${wh.capacity_utilization}%` }}
                      />
                    </div>
                  </>
                )}
                <p className="mt-3 text-xs text-slate-500">Manager: {wh.manager_name}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(adjustItem)}
        onClose={() => setAdjustItem(null)}
        title="Adjust Stock Quantity"
        subtitle={adjustItem ? `${adjustItem.item_name} (${adjustItem.item_sku})` : undefined}
      >
        {adjustItem && (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              Current On-Hand: <strong>{adjustItem.on_hand_quantity}</strong> {adjustItem.uom} ·
              Available: <strong>{adjustItem.available_quantity}</strong> {adjustItem.uom}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Quantity Change (+ add / - deduct)
              </label>
              <input
                type="number"
                value={delta}
                onChange={(e) => setDelta(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Reason</label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAdjustItem(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => adjustMutation.mutate()}
                disabled={adjustMutation.isPending}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Confirm Adjustment
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
