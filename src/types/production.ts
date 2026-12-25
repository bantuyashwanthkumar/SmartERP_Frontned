export type ProductionStatus =
  | 'PLANNED'
  | 'DELAYED'
  | 'CANCELLED'
  | 'WAITING_MATERIALS'
  | 'RELEASED'
  | 'IN_PROGRESS'
  | 'QUALITY_CHECK'
  | 'COMPLETED';

export type WorkOrderStatus = 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'HOLD';

export type QualityStatus = 'PENDING' | 'PASSED' | 'FAILED';

export interface BillOfMaterialItem {
  id: number;
  product_id: number;
  product_name: string;
  material_id: number;
  material_sku: string;
  material_name: string;
  quantity_per_unit: number;
  uom: string;
  machine_hours_per_100?: number;
  labor_hours_per_100?: number;
}

export interface ProductionOrderMaterial {
  material_id: number;
  material_sku: string;
  material_name: string;
  required_quantity: number;
  available_quantity: number;
  issued_quantity: number;
  shortage_quantity: number;
  uom: string;
}

export interface ProductionOrder {
  id: number;
  order_number: string;
  sales_order_number?: string;
  product_id: number;
  product_sku: string;
  product_name: string;
  quantity: number;
  status: ProductionStatus;
  scheduled_start: string;
  scheduled_end: string;
  is_delayed: boolean;
  delay_reason?: string;
  materials_issued: boolean;
  quality_status: QualityStatus;
  materials: ProductionOrderMaterial[];
}

export interface WorkOrder {
  id: number;
  work_order_number: string;
  production_order_number: string;
  product_name: string;
  work_center: string;
  assigned_team?: string;
  estimated_hours?: number;
  actual_hours?: number;
  status: WorkOrderStatus;
}

export interface QualityCheck {
  id: number;
  check_number: string;
  production_order_id: number;
  production_order_number: string;
  product_name: string;
  inspected_quantity: number;
  passed_quantity: number;
  rejected_quantity: number;
  inspector_name: string;
  status: QualityStatus;
  notes: string;
  checked_at: string;
}
