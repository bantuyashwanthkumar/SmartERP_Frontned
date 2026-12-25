export type SalesOrderStatus =
  | 'CREATED'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'ALLOCATED'
  | 'PRODUCTION_REQUIRED'
  | 'READY_TO_SHIP'
  | 'SHIPPED'
  | 'INVOICED';

export interface SalesOrderLine {
  id: number;
  product_id: number;
  product_sku: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  allocated_quantity: number;
}

export interface SalesOrder {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  order_date: string;
  due_date: string;
  status: SalesOrderStatus;
  total_amount: number;
  is_delayed: boolean;
  notes: string;
  lines: SalesOrderLine[];
}

export interface CreateSalesOrderPayload {
  customer_name: string;
  customer_email: string;
  due_date: string;
  notes?: string;
  lines: Array<{
    product_id: number;
    quantity: number;
  }>;
}
