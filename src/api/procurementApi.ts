import axiosClient, { USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import type {
  GoodsReceipt,
  PurchaseOrder,
  PurchaseRequisition,
  Supplier,
  User,
} from '../types';

export const procurementApi = {
  async getRequisitions(): Promise<PurchaseRequisition[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().purchaseRequisitions];
    const { data } = await axiosClient.get<PurchaseRequisition[]>('/api/v1/purchase-requisitions');
    return data;
  },

  async createRequisition(
    materialId: number,
    quantity: number,
    reason: string,
    productionOrderNumber: string | undefined,
    actor: User
  ): Promise<PurchaseRequisition> {
    if (USE_DEMO_DATA) {
      return demoStore.createRequisition(
        materialId,
        quantity,
        reason,
        productionOrderNumber,
        actor
      );
    }
    const { data } = await axiosClient.post<PurchaseRequisition>('/api/v1/purchase-requisitions', {
      material_id: materialId,
      quantity,
      reason,
      production_order_number: productionOrderNumber,
    });
    return data;
  },

  async reviewRequisition(
    reqId: number,
    decision: 'APPROVED' | 'REJECTED',
    comment: string,
    actor: User
  ): Promise<PurchaseRequisition> {
    if (USE_DEMO_DATA) return demoStore.reviewRequisition(reqId, decision, comment, actor);
    const action = decision === 'APPROVED' ? 'approve' : 'reject';
    const { data } = await axiosClient.patch<PurchaseRequisition>(
      `/api/v1/purchase-requisitions/${reqId}/${action}`,
      { comment }
    );
    return data;
  },

  async getPurchaseOrders(): Promise<PurchaseOrder[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().purchaseOrders];
    const { data } = await axiosClient.get<PurchaseOrder[]>('/api/v1/purchase-orders');
    return data;
  },

  async convertToPo(reqId: number, supplierId: number, actor: User): Promise<PurchaseOrder> {
    if (USE_DEMO_DATA) return demoStore.convertRequisitionToPo(reqId, supplierId, actor);
    const { data } = await axiosClient.post<PurchaseOrder>('/api/v1/purchase-orders', {
      requisition_id: reqId,
      supplier_id: supplierId,
    });
    return data;
  },

  async getSuppliers(): Promise<Supplier[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().suppliers];
    const { data } = await axiosClient.get<Supplier[]>('/api/v1/suppliers');
    return data;
  },

  async getGoodsReceipts(): Promise<GoodsReceipt[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().goodsReceipts];
    const { data } = await axiosClient.get<GoodsReceipt[]>('/api/v1/goods-receipts');
    return data;
  },

  async receiveGoods(poId: number, warehouseId: number, actor: User): Promise<GoodsReceipt> {
    if (USE_DEMO_DATA) return demoStore.receiveGoodsForPo(poId, warehouseId, actor);
    const { data } = await axiosClient.post<GoodsReceipt>('/api/v1/goods-receipts', {
      purchase_order_id: poId,
      warehouse_id: warehouseId,
    });
    return data;
  },
};
