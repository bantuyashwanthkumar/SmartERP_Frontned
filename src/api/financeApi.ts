import axiosClient, { fetchList, USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import { toInvoice, toPayment, type ApiInvoice, type ApiPayment } from './backendMappers';
import type { Invoice, Payment, User } from '../types';

export const financeApi = {
  async getInvoices(): Promise<Invoice[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().invoices];
    return (await fetchList<ApiInvoice>('invoices')).map(toInvoice);
  },

  async getPayments(): Promise<Payment[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().payments];
    const [{ data }, invoices] = await Promise.all([
      axiosClient.get<ApiPayment[]>('/api/v1/invoices/payments', { params: { limit: 1000 } }),
      financeApi.getInvoices(),
    ]);
    return data.map((payment) => toPayment(payment, invoices));
  },

  async recordPayment(
    invoiceId: number,
    amount: number,
    method: Payment['method'],
    actor: User
  ): Promise<Invoice> {
    if (USE_DEMO_DATA) return demoStore.recordInvoicePayment(invoiceId, amount, method, actor);
    await axiosClient.post(`/api/v1/invoices/${invoiceId}/payment`, {
      invoice_id: invoiceId,
      amount,
      payment_method: method,
    });
    const { data } = await axiosClient.get<ApiInvoice>(`/api/v1/invoices/${invoiceId}`);
    return toInvoice(data);
  },
};
