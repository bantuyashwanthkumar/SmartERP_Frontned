import axiosClient, { USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import type { Invoice, Payment, User } from '../types';

export const financeApi = {
  async getInvoices(): Promise<Invoice[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().invoices];
    const { data } = await axiosClient.get<Invoice[]>('/api/v1/invoices');
    return data;
  },

  async getPayments(): Promise<Payment[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().payments];
    return [];
  },

  async recordPayment(
    invoiceId: number,
    amount: number,
    method: Payment['method'],
    actor: User
  ): Promise<Invoice> {
    if (USE_DEMO_DATA) return demoStore.recordInvoicePayment(invoiceId, amount, method, actor);
    const { data } = await axiosClient.post<Invoice>(`/api/v1/invoices/${invoiceId}/payment`, {
      amount,
      method,
    });
    return data;
  },
};
