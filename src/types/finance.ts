export type InvoiceType = 'CUSTOMER' | 'SUPPLIER';
export type InvoiceStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'OVERDUE';

export interface Invoice {
  id: number;
  invoice_number: string;
  invoice_type: InvoiceType;
  party_name: string;
  reference_number: string;
  issue_date: string;
  due_date: string;
  amount: number;
  paid_amount: number;
  status: InvoiceStatus;
}

export interface Payment {
  id: number;
  payment_number: string;
  invoice_number: string;
  invoice_type: InvoiceType;
  party_name: string;
  amount: number;
  method: 'BANK_TRANSFER' | 'UPI' | 'CHEQUE' | 'CREDIT_CARD';
  paid_at: string;
}

export interface ApprovalLimit {
  id: number;
  document_type: 'PURCHASE_REQUISITION' | 'PURCHASE_ORDER' | 'PRODUCTION_ORDER';
  role: string;
  max_amount: number;
  requires_dual_approval: boolean;
}

export interface AuditLog {
  id: number;
  actor_name: string;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details: string;
  source: 'USER' | 'AI_APPROVED' | 'SYSTEM';
  created_at: string;
}
