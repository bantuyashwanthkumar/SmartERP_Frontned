import axiosClient, { fetchList, USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import {
  toBom,
  toProductionOrder,
  toQualityCheck,
  toWorkOrder,
  type ApiBom,
  type ApiProductionOrder,
  type ApiQualityCheck,
  type ApiWorkOrder,
} from './backendMappers';
import { inventoryApi } from './inventoryApi';
import type {
  BillOfMaterialItem,
  ProductionOrder,
  QualityCheck,
  User,
  WorkOrder,
} from '../types';

async function mapOrders(orders: ApiProductionOrder[]): Promise<ProductionOrder[]> {
  const [products, inventory] = await Promise.all([
    inventoryApi.getProducts(),
    inventoryApi.getInventory(),
  ]);
  return orders.map((order) => toProductionOrder(order, products, inventory));
}

export const productionApi = {
  async getProductionOrders(): Promise<ProductionOrder[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().productionOrders];
    return mapOrders(await fetchList<ApiProductionOrder>('production-orders'));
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
    const { data } = await axiosClient.post<ApiProductionOrder>('/api/v1/production-orders/', {
      product_id: productId,
      quantity_planned: quantity,
      sales_order_number: salesOrderNumber,
    });
    return (await mapOrders([data]))[0];
  },

  async releaseAndIssue(prodId: number, actor: User): Promise<ProductionOrder> {
    if (USE_DEMO_DATA) return demoStore.releaseAndIssueProduction(prodId, actor);
    const url = `/api/v1/production-orders/${prodId}`;
    const { data: current } = await axiosClient.get<ApiProductionOrder>(url);
    // Already released if an earlier attempt failed while issuing materials
    if (current.status === 'PLANNED') await axiosClient.patch(`${url}/release`);
    const { data } = await axiosClient.patch<ApiProductionOrder>(`${url}/issue-materials`);
    return (await mapOrders([data]))[0];
  },

  async getBoms(): Promise<BillOfMaterialItem[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().boms];
    const [rows, products, materials] = await Promise.all([
      fetchList<ApiBom>('bills-of-material', 'oldest'),
      inventoryApi.getProducts(),
      inventoryApi.getRawMaterials(),
    ]);
    return rows.map((row) => toBom(row, products, materials));
  },

  async getWorkOrders(): Promise<WorkOrder[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().workOrders];
    const [rows, orders] = await Promise.all([
      fetchList<ApiWorkOrder>('work-orders'),
      fetchList<ApiProductionOrder>('production-orders'),
    ]);
    return rows.map((row) => toWorkOrder(row, orders));
  },

  async getQualityChecks(): Promise<QualityCheck[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().qualityChecks];
    const [rows, workOrders, orders] = await Promise.all([
      fetchList<ApiQualityCheck>('quality-checks'),
      fetchList<ApiWorkOrder>('work-orders'),
      fetchList<ApiProductionOrder>('production-orders'),
    ]);
    return rows.map((row) => toQualityCheck(row, workOrders, orders));
  },

  async passQualityCheck(qcId: number, actor: User): Promise<QualityCheck> {
    if (USE_DEMO_DATA) return demoStore.passQualityAndComplete(qcId, actor);
    await axiosClient.post(`/api/v1/quality-checks/${qcId}/pass`);
    const check = (await productionApi.getQualityChecks()).find((qc) => qc.id === qcId);
    if (!check) throw new Error('Quality check not found.');
    return check;
  },
};
