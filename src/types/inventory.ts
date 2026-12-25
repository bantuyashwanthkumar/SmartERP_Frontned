export type ItemType = 'PRODUCT' | 'RAW_MATERIAL';

export type TransactionType =
  | 'STOCK_IN'
  | 'STOCK_OUT'
  | 'RESERVED'
  | 'RELEASED'
  | 'PRODUCTION_ISSUE'
  | 'PRODUCTION_OUTPUT'
  | 'ADJUSTMENT';

export interface Product {
  id: number;
  sku: string;
  name: string;
  category: string;
  uom: string;
  unit_price: number;
  safety_stock: number;
  reorder_point: number;
}

export interface RawMaterial {
  id: number;
  sku: string;
  name: string;
  category: string;
  uom: string;
  unit_cost: number;
  safety_stock: number;
  reorder_point: number;
  preferred_supplier_id?: number;
  preferred_supplier_name?: string;
  lead_time_days?: number;
}

export interface Warehouse {
  id: number;
  code: string;
  name: string;
  location: string;
  capacity_utilization?: number;
  manager_name: string;
}

export interface InventoryItem {
  id: number;
  item_id: number;
  item_sku: string;
  item_name: string;
  item_type: ItemType;
  category: string;
  warehouse_id: number;
  warehouse_name: string;
  bin_location: string;
  uom: string;
  on_hand_quantity: number;
  reserved_quantity: number;
  available_quantity: number;
  safety_stock: number;
  reorder_point: number;
  unit_value: number;
  last_updated: string;
}

export interface InventoryTransaction {
  id: number;
  reference_number: string;
  item_name: string;
  item_sku: string;
  item_type: ItemType;
  warehouse_name: string;
  transaction_type: TransactionType;
  quantity_change: number;
  balance_after?: number;
  performed_by?: string;
  notes: string;
  created_at: string;
}
