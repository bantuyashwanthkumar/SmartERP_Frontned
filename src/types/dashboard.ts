export interface DashboardKPIs {
  total_sales_orders: number;
  open_purchase_orders: number;
  pending_approvals: number;
  low_stock_items: number;
  delayed_production_orders: number;
  delayed_customer_orders: number;
  supplier_on_time_delivery_pct: number;
  inventory_turnover: number;
  production_completion_rate_pct: number;
  inventory_valuation: number;
  monthly_revenue: number;
  pending_liabilities: number;
}

export interface RevenueProductionPoint {
  month: string;
  sales_revenue: number;
  production_cost: number;
  units_produced: number;
}

export interface StockHealthPoint {
  name: string;
  available: number;
  safety_stock: number;
  reorder_point: number;
}

export interface MaterialShortageSummary {
  material_id: number;
  material_name: string;
  production_order_number: string;
  required: number;
  available: number;
  shortage: number;
  uom: string;
  recommended_supplier: string;
  lead_time_days: number;
}
