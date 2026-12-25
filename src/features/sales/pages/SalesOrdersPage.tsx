import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { CheckCircle2, Factory, PackageCheck, Plus, Truck } from 'lucide-react';
import { USE_DEMO_DATA } from '../../../api/axiosClient';
import { inventoryApi } from '../../../api/inventoryApi';
import { productionApi } from '../../../api/productionApi';
import { salesApi } from '../../../api/salesApi';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Badge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import { useAuth } from '../../../hooks/useAuth';
import { usePermissions } from '../../../hooks/usePermissions';
import { useToast } from '../../../hooks/useToast';
import { formatCurrency, formatDate, formatNumber } from '../../../utils/formatters';

const createOrderSchema = z.object({
  customer_name: z.string().min(2, 'Customer name is required'),
  customer_email: z.string().email('Valid email required'),
  due_date: z.string().min(4, 'Due date required'),
  product_id: z.coerce.number().min(1),
  quantity: z.coerce.number().min(1, 'Minimum 1 unit'),
  notes: z.string().optional(),
});

type CreateOrderInput = z.input<typeof createOrderSchema>;
type CreateOrderValues = z.output<typeof createOrderSchema>;

const DEFAULT_DUE_DATE = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

export default function SalesOrdersPage() {
  const { user } = useAuth();
  const { canInvoiceSales } = usePermissions();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);

  const { data: salesOrders = [] } = useQuery({
    queryKey: ['sales-orders'],
    queryFn: salesApi.getSalesOrders,
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: inventoryApi.getProducts,
  });

  const { data: inventory = [] } = useQuery({
    queryKey: ['inventory'],
    queryFn: inventoryApi.getInventory,
  });

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors },
  } = useForm<CreateOrderInput, unknown, CreateOrderValues>({
    resolver: zodResolver(createOrderSchema),
    defaultValues: {
      customer_name: '',
      customer_email: '',
      due_date: DEFAULT_DUE_DATE,
      product_id: 1,
      quantity: 50,
      notes: '',
    },
  });

  // Product ids come from the database, so select the first one once loaded
  const firstProductId = products[0]?.id;
  useEffect(() => {
    if (firstProductId !== undefined && modalOpen) setValue('product_id', firstProductId);
  }, [firstProductId, modalOpen, setValue]);

  const watchedProductId = useWatch({ control, name: 'product_id' });
  const watchedQuantity = useWatch({ control, name: 'quantity' });
  const selectedProductId = Number(watchedProductId || 1);
  const selectedQty = Number(watchedQuantity || 0);
  const getAvailableStock = (productId: number) =>
    inventory
      .filter((i) => i.item_id === productId && i.item_type === 'PRODUCT')
      .reduce((sum, i) => sum + i.available_quantity, 0);
  const availableStock = getAvailableStock(selectedProductId);
  // Demo orders already count available stock as allocated; backend orders do not
  const getShortage = (line: { product_id: number; quantity: number; allocated_quantity: number }) =>
    Math.max(
      0,
      line.quantity -
        line.allocated_quantity -
        (USE_DEMO_DATA ? 0 : getAvailableStock(line.product_id))
    );

  const createMutation = useMutation({
    mutationFn: (values: CreateOrderValues) => {
      if (!user) throw new Error('Not signed in');
      return salesApi.createSalesOrder(
        {
          customer_name: values.customer_name,
          customer_email: values.customer_email,
          due_date: values.due_date,
          notes: values.notes,
          lines: [{ product_id: values.product_id, quantity: values.quantity }],
        },
        user
      );
    },
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['sales-orders'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
      notify(`Created sales order ${order.order_number}`);
      reset();
      setModalOpen(false);
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  const allocateMutation = useMutation({
    mutationFn: (orderId: number) => {
      if (!user) throw new Error('Not signed in');
      return salesApi.allocateSalesOrder(orderId, user);
    },
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['sales-orders'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      notify(
        order.status === 'READY_TO_SHIP'
          ? `${order.order_number} allocated & Ready to Ship`
          : `${order.order_number} still requires finished goods production`,
        order.status === 'READY_TO_SHIP' ? 'success' : 'info'
      );
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  const triggerProdMutation = useMutation({
    mutationFn: ({
      productId,
      shortage,
      orderNumber,
    }: {
      productId: number;
      shortage: number;
      orderNumber: string;
    }) => {
      if (!user) throw new Error('Not signed in');
      return productionApi.createProductionOrder(productId, shortage, orderNumber, user);
    },
    onSuccess: (prod) => {
      queryClient.invalidateQueries({ queryKey: ['production-orders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
      notify(`Created production order ${prod.order_number}`);
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  const shipMutation = useMutation({
    mutationFn: (orderId: number) => {
      if (!user) throw new Error('Not signed in');
      return salesApi.shipAndInvoice(orderId, user);
    },
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['sales-orders'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
      notify(
        order.status === 'INVOICED'
          ? `${order.order_number} shipped & customer invoice generated`
          : `${order.order_number} shipped — awaiting invoice`
      );
    },
    onError: (err: Error) => {
      // Shipping may have succeeded even if invoicing failed
      queryClient.invalidateQueries({ queryKey: ['sales-orders'] });
      notify(err.message, 'error');
    },
  });

  const invoiceMutation = useMutation({
    mutationFn: (orderId: number) => salesApi.generateInvoice(orderId),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['sales-orders'] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      notify(`Invoice generated for ${order.order_number}`);
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales Orders"
        description="Manage customer orders, reserve finished goods inventory, trigger production for shortages, and ship with invoicing."
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Sales Order
          </button>
        }
      />

      <div className="space-y-4">
        {salesOrders.map((order) => (
          <div
            key={order.id}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-sm font-bold text-indigo-700">
                    {order.order_number}
                  </span>
                  <Badge status={order.status} />
                  {order.is_delayed && <Badge status="DELAYED" label="Delayed" />}
                </div>
                <h3 className="mt-1.5 text-base font-bold text-slate-900">{order.customer_name}</h3>
                <p className="text-xs text-slate-500">
                  {order.customer_email} · Ordered {formatDate(order.order_date)} · Due{' '}
                  {formatDate(order.due_date)}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Order Total
                </p>
                <p className="text-xl font-bold text-slate-900">
                  {formatCurrency(order.total_amount)}
                </p>
              </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-slate-100 bg-slate-50/70">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200/70 text-slate-500">
                  <tr>
                    <th className="px-3.5 py-2">Product</th>
                    <th className="px-3.5 py-2 text-right">Ordered</th>
                    <th className="px-3.5 py-2 text-right">Allocated</th>
                    <th className="px-3.5 py-2 text-right">Unit Price</th>
                    <th className="px-3.5 py-2 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.lines.map((line) => (
                    <tr key={line.id}>
                      <td className="px-3.5 py-2.5 font-medium text-slate-900">
                        {line.product_name}{' '}
                        <span className="font-mono text-slate-400">({line.product_sku})</span>
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-semibold">
                        {formatNumber(line.quantity)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        <span
                          className={
                            line.allocated_quantity < line.quantity
                              ? 'font-semibold text-amber-700'
                              : 'font-semibold text-emerald-700'
                          }
                        >
                          {formatNumber(line.allocated_quantity)}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        {formatCurrency(line.unit_price)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-semibold">
                        {formatCurrency(line.line_total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">{order.notes}</p>
              <div className="flex flex-wrap gap-2">
                {(order.status === 'PRODUCTION_REQUIRED' || order.status === 'CREATED') && (
                  <>
                    <button
                      type="button"
                      onClick={() => allocateMutation.mutate(order.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <PackageCheck className="h-3.5 w-3.5 text-indigo-600" />
                      Check & Allocate Stock
                    </button>
                    {order.lines[0] && getShortage(order.lines[0]) > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          triggerProdMutation.mutate({
                            productId: order.lines[0].product_id,
                            shortage: getShortage(order.lines[0]),
                            orderNumber: order.order_number,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100"
                      >
                        <Factory className="h-3.5 w-3.5" />
                        Plan Production ({getShortage(order.lines[0])} units)
                      </button>
                    )}
                  </>
                )}

                {(order.status === 'ALLOCATED' || order.status === 'READY_TO_SHIP') && (
                  <button
                    type="button"
                    onClick={() => shipMutation.mutate(order.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Truck className="h-3.5 w-3.5" />
                    Ship & Generate Invoice
                  </button>
                )}

                {!USE_DEMO_DATA && order.status === 'SHIPPED' && canInvoiceSales && (
                  <button
                    type="button"
                    disabled={invoiceMutation.isPending}
                    onClick={() => invoiceMutation.mutate(order.id)}
                    className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    Generate Invoice
                  </button>
                )}

                {order.status === 'INVOICED' && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> Fulfilled & Invoiced
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Customer Sales Order"
        subtitle="System automatically checks Finished Goods Hub availability upon creation."
      >
        <form
          onSubmit={handleSubmit((values) => createMutation.mutate(values))}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Customer Name
              </label>
              <input
                type="text"
                {...register('customer_name')}
                placeholder="e.g. Horizon Manufacturing"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              {errors.customer_name && (
                <p className="mt-1 text-xs text-rose-600">{errors.customer_name.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Customer Email
              </label>
              <input
                type="email"
                {...register('customer_email')}
                placeholder="buyer@customer.com"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              {errors.customer_email && (
                <p className="mt-1 text-xs text-rose-600">{errors.customer_email.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Product</label>
              <select
                {...register('product_id')}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatCurrency(p.unit_price)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Quantity</label>
              <input
                type="number"
                {...register('quantity')}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              {errors.quantity && (
                <p className="mt-1 text-xs text-rose-600">{errors.quantity.message}</p>
              )}
            </div>
          </div>

          <div
            className={`rounded-xl border p-3 text-xs ${
              selectedQty <= availableStock
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            Available stock: <strong>{availableStock}</strong> units.{' '}
            {selectedQty <= availableStock
              ? 'Full order can be allocated immediately.'
              : `Shortage of ${Math.max(0, selectedQty - availableStock)} units — production will be required.`}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Due Date</label>
            <input
              type="date"
              {...register('due_date')}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Notes (Optional)
            </label>
            <input
              type="text"
              {...register('notes')}
              placeholder="Priority dispatch instructions..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Create Sales Order
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
