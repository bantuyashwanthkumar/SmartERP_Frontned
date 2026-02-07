import axiosClient, { USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import type { CreateSalesOrderPayload, SalesOrder, User } from '../types';

export const salesApi = {
  async getSalesOrders(): Promise<SalesOrder[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().salesOrders];
    const { data } = await axiosClient.get<SalesOrder[]>('/api/v1/sales-orders');
    return data;
  },

  async createSalesOrder(payload: CreateSalesOrderPayload, actor: User): Promise<SalesOrder> {
    if (USE_DEMO_DATA) return demoStore.createSalesOrder(payload, actor);
    const { data } = await axiosClient.post<SalesOrder>('/api/v1/sales-orders', payload);
    return data;
  },

  async allocateSalesOrder(orderId: number, actor: User): Promise<SalesOrder> {
    if (USE_DEMO_DATA) return demoStore.allocateSalesOrder(orderId, actor);
    const { data } = await axiosClient.post<SalesOrder>(`/api/v1/sales-orders/${orderId}/allocate`);
    return data;
  },

  async shipAndInvoice(orderId: number, actor: User): Promise<SalesOrder> {
    if (USE_DEMO_DATA) return demoStore.shipAndInvoiceSalesOrder(orderId, actor);
    const { data } = await axiosClient.post<SalesOrder>(`/api/v1/sales-orders/${orderId}/ship`);
    return data;
  },
};
