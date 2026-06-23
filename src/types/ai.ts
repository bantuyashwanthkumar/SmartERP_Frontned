export type RecommendationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type AiActionType =
  | 'CREATE_PURCHASE_REQUISITION'
  | 'RELEASE_PRODUCTION_ORDER'
  | 'ALLOCATE_SALES_ORDER';

export interface AiRecommendation {
  id: string;
  title: string;
  summary: string;
  action_type: AiActionType;
  payload: {
    material_id?: number;
    material_name?: string;
    quantity?: number;
    production_order_number?: string;
    supplier_name?: string;
    estimated_amount?: number;
    sales_order_id?: number;
  };
  impact_note: string;
  status: RecommendationStatus;
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
}

export interface AiMessage {
  id: string;
  sender: 'USER' | 'ASSISTANT';
  content: string;
  highlights?: string[];
  recommendation?: AiRecommendation;
  created_at: string;
}
