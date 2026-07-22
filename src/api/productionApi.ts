import axiosClient, { USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import type {
  BillOfMaterialItem,
  ProductionOrder,
  QualityCheck,
  User,
  WorkOrder,
} from '../types';

export const productionApi = {
  async getProductionOrders(): Promise<ProductionOrder[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().productionOrders];
    const { data } = await axiosClient.get<ProductionOrder[]>('/api/v1/production-orders');
    return data;
  },

  async createProductionOrder(
    productId: number,
    quantity: number,
    salesOrderNumber: string | undefined,
    actor: User
  ): Promise<ProductionOrder> {
    if (USE_DEMO_DATA) {
      return demoStore.createProductionOrder(productId, quantity, salesOrderNumber, actor);
    }
    const { data } = await axiosClient.post<ProductionOrder>('/api/v1/production-orders', {
      product_id: productId,
      quantity,
      sales_order_number: salesOrderNumber,
    });
    return data;
  },

  async releaseAndIssue(prodId: number, actor: User): Promise<ProductionOrder> {
    if (USE_DEMO_DATA) return demoStore.releaseAndIssueProduction(prodId, actor);
    const { data } = await axiosClient.patch<ProductionOrder>(
      `/api/v1/production-orders/${prodId}/release`
    );
    return data;
  },

  async getBoms(): Promise<BillOfMaterialItem[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().boms];
    const { data } = await axiosClient.get<BillOfMaterialItem[]>('/api/v1/bills-of-material');
    return data;
  },

  async getWorkOrders(): Promise<WorkOrder[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().workOrders];
    const { data } = await axiosClient.get<WorkOrder[]>('/api/v1/work-orders');
    return data;
  },

  async getQualityChecks(): Promise<QualityCheck[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().qualityChecks];
    const { data } = await axiosClient.get<QualityCheck[]>('/api/v1/quality-checks');
    return data;
  },

  async passQualityCheck(qcId: number, actor: User): Promise<QualityCheck> {
    if (USE_DEMO_DATA) return demoStore.passQualityAndComplete(qcId, actor);
    const { data } = await axiosClient.post<QualityCheck>(`/api/v1/quality-checks/${qcId}/pass`);
    return data;
  },
};
