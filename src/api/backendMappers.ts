// Translates FastAPI response shapes into the types the UI works with.
import type {
  AiMessage,
  AuditLog,
  BillOfMaterialItem,
  DashboardKPIs,
  GoodsReceipt,
  InventoryItem,
  InventoryTransaction,
  Invoice,
  Payment,
  Product,
  ProductionOrder,
  ProductionStatus,
  PurchaseOrder,
  PurchaseOrderStatus,
  PurchaseRequisition,
  QualityCheck,
  RawMaterial,
  RoleName,
  SalesOrder,
  SalesOrderStatus,
  Supplier,
  TransactionType,
  User,
  Warehouse,
  WorkOrder,
  WorkOrderStatus,
} from '../types';

type Nullable<T> = T | null;

export interface ApiUser {
  id: number;
  full_name: string;
  email: string;
  role: RoleName;
  is_active: boolean;
  created_at: Nullable<string>;
}

interface ApiItemMaster {
  id: number;
  sku: string;
  name: string;
  category: Nullable<string>;
  unit_of_measure: string;
  safety_stock: number;
  reorder_point: number;
}
export interface ApiProduct extends ApiItemMaster {
  sales_price: number;
}
export interface ApiRawMaterial extends ApiItemMaster {
  unit_cost: number;
}

export interface ApiWarehouse {
  id: number;
  code: string;
  name: string;
  location: Nullable<string>;
  manager_name: Nullable<string>;
}

export interface ApiInventory {
  id: number;
  product_id: Nullable<number>;
  raw_material_id: Nullable<number>;
  warehouse_id: number;
  location: string;
  quantity_on_hand: number;
  quantity_reserved: number;
  quantity_available: number;
  last_movement_date: Nullable<string>;
  updated_at: Nullable<string>;
}

export interface ApiTransaction {
  id: number;
  inventory_id: number;
  transaction_type: string;
  quantity: number;
  reference_type: Nullable<string>;
  reference_id: Nullable<number>;
  notes: Nullable<string>;
  created_at: string;
}

export interface ApiSalesOrder {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: Nullable<string>;
  status: string;
  due_date: Nullable<string>;
  notes: Nullable<string>;
  total_amount: number;
  created_at: string;
  lines: Array<{
    id: number;
    product_id: number;
    quantity: number;
    unit_price: number;
    line_total: number;
  }>;
}

export interface ApiSupplier {
  id: number;
  name: string;
  contact_person: Nullable<string>;
  email: Nullable<string>;
  phone: Nullable<string>;
  lead_time_days: number;
  on_time_delivery_rate: number;
}

export interface ApiRequisition {
  id: number;
  requisition_number: string;
  material_id: Nullable<number>;
  material_name: Nullable<string>;
  quantity: number;
  estimated_cost: number;
  required_date: Nullable<string>;
  reason: Nullable<string>;
  production_order_number: Nullable<string>;
  status: string;
  requested_by_name: Nullable<string>;
  approved_by_name: Nullable<string>;
  approved_at: Nullable<string>;
  approver_comments: Nullable<string>;
  created_at: string;
}

export interface ApiPurchaseOrder {
  id: number;
  order_number: string;
  requisition_id: Nullable<number>;
  supplier_id: Nullable<number>;
  supplier_name: Nullable<string>;
  status: string;
  total_amount: number;
  expected_delivery: Nullable<string>;
  created_at: string;
  lines: Array<{
    material_id: Nullable<number>;
    material_name: Nullable<string>;
    quantity: number;
    unit_price: number;
  }>;
}

export interface ApiGoodsReceipt {
  id: number;
  receipt_number: string;
  purchase_order_id: number;
  warehouse_id: number;
  status: string;
  received_by_name: Nullable<string>;
  received_at: Nullable<string>;
  created_at: string;
  lines: Array<{
    material_id: Nullable<number>;
    material_name: Nullable<string>;
    quantity_received: number;
  }>;
}

export interface ApiBom {
  id: number;
  product_id: number;
  raw_material_id: number;
  quantity_required: number;
  unit_of_measure: string;
}

export interface ApiProductionOrder {
  id: number;
  order_number: string;
  sales_order_number: Nullable<string>;
  product_id: number;
  product_name: Nullable<string>;
  quantity_planned: number;
  status: string;
  start_date: Nullable<string>;
  completion_date: Nullable<string>;
  notes: Nullable<string>;
  created_at: string;
  materials: Array<{
    raw_material_id: number;
    raw_material_name: Nullable<string>;
    quantity_required: number;
    quantity_issued: number;
  }>;
}

export interface ApiWorkOrder {
  id: number;
  work_order_number: string;
  production_order_id: number;
  status: string;
  work_center: Nullable<string>;
}

export interface ApiQualityCheck {
  id: number;
  work_order_id: number;
  status: QualityCheck['status'];
  checked_by_name: Nullable<string>;
  checked_at: Nullable<string>;
  created_at: Nullable<string>;
  notes: Nullable<string>;
}

export interface ApiInvoice {
  id: number;
  invoice_number: string;
  invoice_type: string;
  customer_name: string;
  reference_number: Nullable<string>;
  total_amount: number;
  paid_amount: number;
  status: string;
  due_date: Nullable<string>;
  created_at: string;
}

export interface ApiPayment {
  id: number;
  invoice_id: number;
  amount: number;
  payment_method: Nullable<string>;
  payment_date: string;
}

export interface ApiKpis {
  total_sales_orders: number;
  open_purchase_orders: number;
  pending_approvals: number;
  low_stock_items: number;
  delayed_production_orders: number;
  delayed_customer_orders: number;
  supplier_on_time_delivery_rate: number;
  inventory_turnover: number;
  production_completion_rate: number;
  inventory_valuation: number;
  monthly_revenue: number;
  pending_liabilities: number;
}

export interface ApiAuditLog {
  id: number;
  user_id: Nullable<number>;
  action: string;
  table_name: Nullable<string>;
  record_id: Nullable<number>;
  new_values: Nullable<string>;
  created_at: string;
}

export interface ApiConversation {
  id: number;
  question: string;
  answer: Nullable<string>;
  created_at: string;
}

export interface ApiRecommendation {
  id: number;
  conversation_id: number;
  action_description: string;
  status: string;
  approved_by_name: Nullable<string>;
  approved_at: Nullable<string>;
  created_at: string;
}

const byId = <T extends { id: number }>(rows: T[]) => new Map(rows.map((row) => [row.id, row]));

const isPastDue = (date: Nullable<string>) =>
  Boolean(date) && date!.slice(0, 10) < new Date().toISOString().slice(0, 10);

export const toUser = (u: ApiUser): User => ({
  id: u.id,
  name: u.full_name,
  email: u.email,
  role: u.role,
  department: '—',
  is_active: u.is_active,
  created_at: u.created_at ?? '',
});

export const toProduct = (p: ApiProduct): Product => ({
  id: p.id,
  sku: p.sku,
  name: p.name,
  category: p.category ?? '',
  uom: p.unit_of_measure,
  unit_price: p.sales_price,
  safety_stock: p.safety_stock,
  reorder_point: p.reorder_point,
});

export const toRawMaterial = (m: ApiRawMaterial): RawMaterial => ({
  id: m.id,
  sku: m.sku,
  name: m.name,
  category: m.category ?? '',
  uom: m.unit_of_measure,
  unit_cost: m.unit_cost,
  safety_stock: m.safety_stock,
  reorder_point: m.reorder_point,
});

export const toWarehouse = (w: ApiWarehouse): Warehouse => ({
  id: w.id,
  code: w.code,
  name: w.name,
  location: w.location ?? '',
  manager_name: w.manager_name ?? '—',
});

export function toInventoryItems(
  rows: ApiInventory[],
  products: Product[],
  materials: RawMaterial[],
  warehouses: Warehouse[]
): InventoryItem[] {
  const productById = byId(products);
  const materialById = byId(materials);
  const warehouseById = byId(warehouses);
  return rows.map((row) => {
    const isProduct = row.product_id !== null;
    const product = isProduct ? productById.get(row.product_id!) : undefined;
    const material = isProduct ? undefined : materialById.get(row.raw_material_id ?? -1);
    const item = product ?? material;
    return {
      id: row.id,
      item_id: row.product_id ?? row.raw_material_id ?? 0,
      item_sku: item?.sku ?? '—',
      item_name: item?.name ?? 'Unknown item',
      item_type: isProduct ? 'PRODUCT' : 'RAW_MATERIAL',
      category: item?.category ?? '',
      warehouse_id: row.warehouse_id,
      warehouse_name: warehouseById.get(row.warehouse_id)?.name ?? '—',
      bin_location: row.location,
      uom: item?.uom ?? 'units',
      on_hand_quantity: row.quantity_on_hand,
      reserved_quantity: row.quantity_reserved,
      available_quantity: row.quantity_available,
      safety_stock: item?.safety_stock ?? 0,
      reorder_point: item?.reorder_point ?? 0,
      unit_value: product?.unit_price ?? material?.unit_cost ?? 0,
      last_updated: row.last_movement_date ?? row.updated_at ?? '',
    };
  });
}

function toTransactionType(tx: ApiTransaction): TransactionType {
  const isProduction = tx.reference_type === 'production_order';
  if (tx.transaction_type === 'IN') return isProduction ? 'PRODUCTION_OUTPUT' : 'STOCK_IN';
  if (tx.transaction_type === 'OUT') return isProduction ? 'PRODUCTION_ISSUE' : 'STOCK_OUT';
  if (tx.transaction_type === 'RESERVED') return 'RESERVED';
  return 'ADJUSTMENT';
}

export function toTransactions(
  rows: ApiTransaction[],
  inventory: InventoryItem[]
): InventoryTransaction[] {
  const inventoryById = byId(inventory);
  return rows.map((tx) => {
    const item = inventoryById.get(tx.inventory_id);
    const isOutgoing = tx.transaction_type === 'OUT' || tx.transaction_type === 'RESERVED';
    return {
      id: tx.id,
      reference_number: tx.reference_type
        ? `${tx.reference_type.replace(/_/g, ' ')}${tx.reference_id ? ` #${tx.reference_id}` : ''}`
        : `TX-${tx.id}`,
      item_name: item?.item_name ?? 'Unknown item',
      item_sku: item?.item_sku ?? '—',
      item_type: item?.item_type ?? 'PRODUCT',
      warehouse_name: item?.warehouse_name ?? '—',
      transaction_type: toTransactionType(tx),
      quantity_change: isOutgoing ? -tx.quantity : tx.quantity,
      notes: tx.notes ?? '',
      created_at: tx.created_at,
    };
  });
}

export function toSalesOrder(order: ApiSalesOrder, products: Product[]): SalesOrder {
  const productById = byId(products);
  const isAllocated = ['ALLOCATED', 'SHIPPED', 'INVOICED'].includes(order.status);
  const isOpen = !['SHIPPED', 'INVOICED', 'CANCELLED'].includes(order.status);
  return {
    id: order.id,
    order_number: order.order_number,
    customer_name: order.customer_name,
    customer_email: order.customer_email ?? '',
    order_date: order.created_at,
    due_date: order.due_date ?? '',
    status: (order.status === 'ALLOCATED' ? 'READY_TO_SHIP' : order.status) as SalesOrderStatus,
    total_amount: order.total_amount,
    is_delayed: isOpen && isPastDue(order.due_date),
    notes: order.notes ?? '',
    lines: order.lines.map((line) => ({
      id: line.id,
      product_id: line.product_id,
      product_sku: productById.get(line.product_id)?.sku ?? '—',
      product_name: productById.get(line.product_id)?.name ?? `Product #${line.product_id}`,
      quantity: line.quantity,
      unit_price: line.unit_price,
      line_total: line.line_total,
      allocated_quantity: isAllocated ? line.quantity : 0,
    })),
  };
}

export const toSupplier = (s: ApiSupplier): Supplier => ({
  id: s.id,
  code: `SUP-${s.id}`,
  name: s.name,
  contact_person: s.contact_person ?? '',
  email: s.email ?? '',
  phone: s.phone ?? '',
  lead_time_days: s.lead_time_days,
  on_time_delivery_pct: s.on_time_delivery_rate,
  supplied_materials: [],
});

export function toRequisition(r: ApiRequisition, materials: RawMaterial[]): PurchaseRequisition {
  const material = materials.find((m) => m.id === r.material_id);
  return {
    id: r.id,
    requisition_number: r.requisition_number,
    material_id: r.material_id ?? 0,
    material_sku: material?.sku ?? '—',
    material_name: r.material_name ?? material?.name ?? 'Unknown material',
    quantity: r.quantity,
    uom: material?.uom ?? 'units',
    estimated_amount: r.estimated_cost,
    required_date: r.required_date ?? '',
    requested_by: r.requested_by_name ?? 'Unknown',
    reason: r.reason ?? '',
    production_order_number: r.production_order_number ?? undefined,
    status: (r.status === 'CONVERTED'
      ? 'CONVERTED_TO_PO'
      : r.status) as PurchaseRequisition['status'],
    approved_by: r.approved_by_name ?? undefined,
    approved_at: r.approved_at ?? undefined,
    approver_comment: r.approver_comments ?? undefined,
    created_at: r.created_at,
  };
}

export function toPurchaseOrder(po: ApiPurchaseOrder, materials: RawMaterial[]): PurchaseOrder {
  const line = po.lines[0];
  const material = materials.find((m) => m.id === line?.material_id);
  const extraLines = po.lines.length - 1;
  const name = line?.material_name ?? material?.name ?? '—';
  return {
    id: po.id,
    po_number: po.order_number,
    requisition_id: po.requisition_id ?? undefined,
    supplier_id: po.supplier_id ?? 0,
    supplier_name: po.supplier_name ?? '—',
    material_id: line?.material_id ?? 0,
    material_name: extraLines > 0 ? `${name} +${extraLines} more` : name,
    quantity: line?.quantity ?? 0,
    uom: material?.uom ?? 'units',
    unit_price: line?.unit_price ?? 0,
    total_amount: po.total_amount,
    expected_delivery: po.expected_delivery?.slice(0, 10) ?? '',
    status: (po.status === 'SENT' ? 'SENT_TO_SUPPLIER' : po.status) as PurchaseOrderStatus,
    is_delayed: !['RECEIVED', 'CANCELLED'].includes(po.status) && isPastDue(po.expected_delivery),
    created_at: po.created_at,
  };
}

export function toGoodsReceipt(
  gr: ApiGoodsReceipt,
  purchaseOrders: PurchaseOrder[],
  warehouses: Warehouse[]
): GoodsReceipt {
  const po = purchaseOrders.find((p) => p.id === gr.purchase_order_id);
  const line = gr.lines[0];
  return {
    id: gr.id,
    receipt_number: gr.receipt_number,
    purchase_order_id: gr.purchase_order_id,
    po_number: po?.po_number ?? '—',
    supplier_name: po?.supplier_name ?? '—',
    material_id: line?.material_id ?? 0,
    material_name: line?.material_name ?? po?.material_name ?? '—',
    received_quantity: line?.quantity_received ?? 0,
    uom: po?.uom ?? 'units',
    warehouse_id: gr.warehouse_id,
    warehouse_name: warehouses.find((w) => w.id === gr.warehouse_id)?.name ?? '—',
    received_by: gr.received_by_name ?? '—',
    status: 'RECEIVED',
    received_at: gr.received_at ?? gr.created_at,
  };
}

export function toBom(b: ApiBom, products: Product[], materials: RawMaterial[]): BillOfMaterialItem {
  const material = materials.find((m) => m.id === b.raw_material_id);
  return {
    id: b.id,
    product_id: b.product_id,
    product_name: products.find((p) => p.id === b.product_id)?.name ?? '—',
    material_id: b.raw_material_id,
    material_sku: material?.sku ?? '—',
    material_name: material?.name ?? '—',
    quantity_per_unit: b.quantity_required,
    uom: b.unit_of_measure,
  };
}

export function toProductionOrder(
  po: ApiProductionOrder,
  products: Product[],
  inventory: InventoryItem[]
): ProductionOrder {
  const product = products.find((p) => p.id === po.product_id);
  const issued = ['IN_PROGRESS', 'COMPLETED'].includes(po.status);
  const materials = po.materials.map((m) => {
    const stock = inventory.filter(
      (i) => i.item_type === 'RAW_MATERIAL' && i.item_id === m.raw_material_id
    );
    const available = stock.reduce((sum, i) => sum + i.available_quantity, 0);
    return {
      material_id: m.raw_material_id,
      material_sku: stock[0]?.item_sku ?? '—',
      material_name: m.raw_material_name ?? stock[0]?.item_name ?? '—',
      required_quantity: m.quantity_required,
      available_quantity: available,
      issued_quantity: m.quantity_issued,
      shortage_quantity: issued ? 0 : Math.max(0, m.quantity_required - available),
      uom: stock[0]?.uom ?? 'units',
    };
  });
  const isShort = materials.some((m) => m.shortage_quantity > 0);
  return {
    id: po.id,
    order_number: po.order_number,
    sales_order_number: po.sales_order_number ?? undefined,
    product_id: po.product_id,
    product_sku: product?.sku ?? '—',
    product_name: po.product_name ?? product?.name ?? '—',
    quantity: po.quantity_planned,
    status: (po.status === 'PLANNED' && isShort
      ? 'WAITING_MATERIALS'
      : po.status) as ProductionStatus,
    scheduled_start: po.start_date ?? po.created_at,
    scheduled_end: po.completion_date ?? '',
    is_delayed: po.status === 'DELAYED',
    delay_reason: po.notes ?? undefined,
    materials_issued: issued,
    quality_status: po.status === 'COMPLETED' ? 'PASSED' : 'PENDING',
    materials,
  };
}

const WORK_ORDER_STATUS: Record<string, WorkOrderStatus> = {
  CREATED: 'QUEUED',
  RELEASED: 'QUEUED',
  IN_PROGRESS: 'RUNNING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'HOLD',
};

export function toWorkOrder(wo: ApiWorkOrder, orders: ApiProductionOrder[]): WorkOrder {
  const order = orders.find((o) => o.id === wo.production_order_id);
  return {
    id: wo.id,
    work_order_number: wo.work_order_number,
    production_order_number: order?.order_number ?? '—',
    product_name: order?.product_name ?? '—',
    work_center: wo.work_center ?? 'Unassigned work center',
    status: WORK_ORDER_STATUS[wo.status] ?? 'QUEUED',
  };
}

export function toQualityCheck(
  qc: ApiQualityCheck,
  workOrders: ApiWorkOrder[],
  orders: ApiProductionOrder[]
): QualityCheck {
  const workOrder = workOrders.find((w) => w.id === qc.work_order_id);
  const order = orders.find((o) => o.id === workOrder?.production_order_id);
  const quantity = order?.quantity_planned ?? 0;
  return {
    id: qc.id,
    check_number: `QC-${qc.id}`,
    production_order_id: order?.id ?? 0,
    production_order_number: order?.order_number ?? '—',
    product_name: order?.product_name ?? '—',
    inspected_quantity: quantity,
    passed_quantity: qc.status === 'PASSED' ? quantity : 0,
    rejected_quantity: qc.status === 'FAILED' ? quantity : 0,
    inspector_name: qc.checked_by_name ?? 'Not inspected yet',
    status: qc.status,
    notes: qc.notes ?? 'Final inspection',
    checked_at: qc.checked_at ?? qc.created_at ?? '',
  };
}

export function toInvoice(inv: ApiInvoice): Invoice {
  const isOpen = !['PAID', 'CANCELLED'].includes(inv.status);
  let status: Invoice['status'] = 'UNPAID';
  if (!isOpen) status = 'PAID';
  else if (inv.status === 'OVERDUE' || isPastDue(inv.due_date)) status = 'OVERDUE';
  else if (inv.paid_amount > 0) status = 'PARTIAL';
  return {
    id: inv.id,
    invoice_number: inv.invoice_number,
    invoice_type: inv.invoice_type === 'PURCHASE' ? 'SUPPLIER' : 'CUSTOMER',
    party_name: inv.customer_name,
    reference_number: inv.reference_number ?? '—',
    issue_date: inv.created_at,
    due_date: inv.due_date ?? '',
    amount: inv.total_amount,
    paid_amount: inv.paid_amount,
    status,
  };
}

export function toPayment(p: ApiPayment, invoices: Invoice[]): Payment {
  const invoice = invoices.find((i) => i.id === p.invoice_id);
  return {
    id: p.id,
    payment_number: `PAY-${p.id}`,
    invoice_number: invoice?.invoice_number ?? '—',
    invoice_type: invoice?.invoice_type ?? 'CUSTOMER',
    party_name: invoice?.party_name ?? '—',
    amount: p.amount,
    method: (p.payment_method ?? 'BANK_TRANSFER') as Payment['method'],
    paid_at: p.payment_date,
  };
}

export const toKpis = ({
  supplier_on_time_delivery_rate,
  production_completion_rate,
  ...rest
}: ApiKpis): DashboardKPIs => ({
  ...rest,
  supplier_on_time_delivery_pct: supplier_on_time_delivery_rate,
  production_completion_rate_pct: production_completion_rate,
});

export function toAuditLog(log: ApiAuditLog, users: User[]): AuditLog {
  const actor = users.find((u) => u.id === log.user_id);
  return {
    id: log.id,
    actor_name: actor?.name ?? 'System',
    actor_role: actor?.role ?? '',
    action: log.action,
    entity_type: log.table_name ?? '—',
    entity_id: String(log.record_id ?? '—'),
    details: log.new_values ?? '',
    source: log.action === 'AI_RECOMMENDATION_APPROVED' ? 'AI_APPROVED' : 'USER',
    created_at: log.created_at,
  };
}

/** Conversations arrive newest first; the chat thread reads oldest first. */
export function toAiMessages(
  conversations: ApiConversation[],
  recommendations: ApiRecommendation[]
): AiMessage[] {
  return [...conversations].reverse().flatMap((c): AiMessage[] => {
    const rec = recommendations.find((r) => r.conversation_id === c.id);
    const [content, ...lines] = (c.answer ?? '').trim().split('\n');
    return [
      { id: `user-${c.id}`, sender: 'USER', content: c.question, created_at: c.created_at },
      {
        // The review endpoints are keyed by recommendation id
        id: rec ? String(rec.id) : `ai-${c.id}`,
        sender: 'ASSISTANT',
        content,
        highlights: lines.map((line) => line.replace(/^- /, '')),
        created_at: c.created_at,
        recommendation: rec && {
          id: String(rec.id),
          title: rec.action_description,
          summary: 'Quantities top each material up to its reorder point.',
          action_type: 'CREATE_PURCHASE_REQUISITION',
          payload: {},
          impact_note: 'Creates purchase requisitions that still need Purchase Manager approval.',
          status: rec.status as 'PENDING' | 'APPROVED' | 'REJECTED',
          reviewed_by: rec.approved_by_name ?? undefined,
          reviewed_at: rec.approved_at ?? undefined,
          created_at: rec.created_at,
        },
      },
    ];
  });
}
