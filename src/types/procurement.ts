export type RequisitionStatus =
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'CONVERTED_TO_PO';

export type PurchaseOrderStatus =
  | 'DRAFT'
  | 'CANCELLED'
  | 'SENT_TO_SUPPLIER'
  | 'CONFIRMED'
  | 'SHIPPED'
  | 'RECEIVED';

export interface Supplier {
  id: number;
  code: string;
  name: string;
  contact_person: string;
  email: string;
  phone: string;
  lead_time_days: number;
  on_time_delivery_pct: number;
  rating?: number;
  supplied_materials: string[];
}

export interface PurchaseRequisition {
  id: number;
  requisition_number: string;
  material_id: number;
  material_sku: string;
  material_name: string;
  quantity: number;
  uom: string;
  estimated_amount: number;
  required_date: string;
  requested_by: string;
  reason: string;
  production_order_number?: string;
  status: RequisitionStatus;
  approved_by?: string;
  approved_at?: string;
  approver_comment?: string;
  created_by_ai?: boolean;
  created_at: string;
}

export interface PurchaseOrder {
  id: number;
  po_number: string;
  requisition_id?: number;
  requisition_number?: string;
  supplier_id: number;
  supplier_name: string;
  material_id: number;
  material_name: string;
  quantity: number;
  uom: string;
  unit_price: number;
  total_amount: number;
  expected_delivery: string;
  status: PurchaseOrderStatus;
  is_delayed: boolean;
  created_at: string;
}

export interface GoodsReceipt {
  id: number;
  receipt_number: string;
  purchase_order_id: number;
  po_number: string;
  supplier_name: string;
  material_id: number;
  material_name: string;
  received_quantity: number;
  uom: string;
  warehouse_id: number;
  warehouse_name: string;
  received_by: string;
  status: 'RECEIVED' | 'INSPECTED';
  received_at: string;
}
