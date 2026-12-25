import axiosClient, { fetchList, USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import { toSalesOrder, type ApiSalesOrder } from './backendMappers';
import { inventoryApi } from './inventoryApi';
import type { CreateSalesOrderPayload, SalesOrder, User } from '../types';

// Mirrors the roles allowed on POST /sales-orders/{id}/invoice
const INVOICING_ROLES = ['ADMIN', 'SALES_USER', 'FINANCE_USER'];

const mapOrder = async (order: ApiSalesOrder) =>
  toSalesOrder(order, await inventoryApi.getProducts());

export const salesApi = {
  async getSalesOrders(): Promise<SalesOrder[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().salesOrders];
    const [orders, products] = await Promise.all([
      fetchList<ApiSalesOrder>('sales-orders'),
      inventoryApi.getProducts(),
    ]);
    return orders.map((order) => toSalesOrder(order, products));
  },

  async createSalesOrder(payload: CreateSalesOrderPayload, actor: User): Promise<SalesOrder> {
    if (USE_DEMO_DATA) return demoStore.createSalesOrder(payload, actor);
    const { data } = await axiosClient.post<ApiSalesOrder>('/api/v1/sales-orders/', payload);
    return mapOrder(data);
  },

  async allocateSalesOrder(orderId: number, actor: User): Promise<SalesOrder> {
    if (USE_DEMO_DATA) return demoStore.allocateSalesOrder(orderId, actor);
    const { data } = await axiosClient.post<ApiSalesOrder>(
      `/api/v1/sales-orders/${orderId}/allocate`
    );
    return mapOrder(data);
  },

  async shipAndInvoice(orderId: number, actor: User): Promise<SalesOrder> {
    if (USE_DEMO_DATA) return demoStore.shipAndInvoiceSalesOrder(orderId, actor);
    const { data } = await axiosClient.post<ApiSalesOrder>(
      `/api/v1/sales-orders/${orderId}/ship`
    );
    // Warehouse users ship; the invoice is then raised by sales or finance
    if (!INVOICING_ROLES.includes(actor.role)) return mapOrder(data);
    return salesApi.generateInvoice(orderId);
  },

  async generateInvoice(orderId: number): Promise<SalesOrder> {
    await axiosClient.post(`/api/v1/sales-orders/${orderId}/invoice`);
    const { data } = await axiosClient.get<ApiSalesOrder>(`/api/v1/sales-orders/${orderId}`);
    return mapOrder(data);
  },
};
