import axiosClient, { fetchList, USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import {
  toGoodsReceipt,
  toPurchaseOrder,
  toRequisition,
  toSupplier,
  type ApiGoodsReceipt,
  type ApiPurchaseOrder,
  type ApiRequisition,
  type ApiSupplier,
} from './backendMappers';
import { inventoryApi } from './inventoryApi';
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
    const [rows, materials] = await Promise.all([
      fetchList<ApiRequisition>('purchase-requisitions'),
      inventoryApi.getRawMaterials(),
    ]);
    return rows.map((row) => toRequisition(row, materials));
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
    const { data } = await axiosClient.post<ApiRequisition>('/api/v1/purchase-requisitions/', {
      material_id: materialId,
      quantity,
      reason,
      production_order_number: productionOrderNumber,
    });
    return toRequisition(data, await inventoryApi.getRawMaterials());
  },

  async reviewRequisition(
    reqId: number,
    decision: 'APPROVED' | 'REJECTED',
    comment: string,
    actor: User
  ): Promise<PurchaseRequisition> {
    if (USE_DEMO_DATA) return demoStore.reviewRequisition(reqId, decision, comment, actor);
    const action = decision === 'APPROVED' ? 'approve' : 'reject';
    const { data } = await axiosClient.patch<ApiRequisition>(
      `/api/v1/purchase-requisitions/${reqId}/${action}`,
      { approver_comments: comment }
    );
    return toRequisition(data, await inventoryApi.getRawMaterials());
  },

  async getPurchaseOrders(): Promise<PurchaseOrder[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().purchaseOrders];
    const [rows, materials] = await Promise.all([
      fetchList<ApiPurchaseOrder>('purchase-orders'),
      inventoryApi.getRawMaterials(),
    ]);
    return rows.map((row) => toPurchaseOrder(row, materials));
  },

  async convertToPo(reqId: number, supplierId: number, actor: User): Promise<PurchaseOrder> {
    if (USE_DEMO_DATA) return demoStore.convertRequisitionToPo(reqId, supplierId, actor);
    const { data } = await axiosClient.post<ApiPurchaseOrder>('/api/v1/purchase-orders/', {
      requisition_id: reqId,
      supplier_id: supplierId,
    });
    // The API lets purchase managers create orders, but only buyers and admins send them
    if (actor.role === 'BUYER' || actor.role === 'ADMIN') {
      return procurementApi.sendPurchaseOrder(data.id);
    }
    return toPurchaseOrder(data, await inventoryApi.getRawMaterials());
  },

  async sendPurchaseOrder(poId: number): Promise<PurchaseOrder> {
    const { data } = await axiosClient.patch<ApiPurchaseOrder>(
      `/api/v1/purchase-orders/${poId}/send`
    );
    return toPurchaseOrder(data, await inventoryApi.getRawMaterials());
  },

  async getSuppliers(): Promise<Supplier[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().suppliers];
    return (await fetchList<ApiSupplier>('suppliers', 'oldest')).map(toSupplier);
  },

  async getGoodsReceipts(): Promise<GoodsReceipt[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().goodsReceipts];
    const [rows, orders, warehouses] = await Promise.all([
      fetchList<ApiGoodsReceipt>('goods-receipts'),
      procurementApi.getPurchaseOrders(),
      inventoryApi.getWarehouses(),
    ]);
    return rows
      .filter((row) => row.status === 'RECEIVED')
      .map((row) => toGoodsReceipt(row, orders, warehouses));
  },

  async receiveGoods(poId: number, warehouseId: number, actor: User): Promise<GoodsReceipt> {
    if (USE_DEMO_DATA) return demoStore.receiveGoodsForPo(poId, warehouseId, actor);
    const { data } = await axiosClient.post<ApiGoodsReceipt>('/api/v1/goods-receipts/', {
      purchase_order_id: poId,
      warehouse_id: warehouseId,
    });
    // Creating the receipt drafts it; receiving it posts the stock and supplier invoice
    const { data: received } = await axiosClient.post<ApiGoodsReceipt>(
      `/api/v1/goods-receipts/${data.id}/receive`
    );
    const [orders, warehouses] = await Promise.all([
      procurementApi.getPurchaseOrders(),
      inventoryApi.getWarehouses(),
    ]);
    return toGoodsReceipt(received, orders, warehouses);
  },
};
