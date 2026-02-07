import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CreditCard, IndianRupee, ReceiptIndianRupee, Wallet } from 'lucide-react';
import { financeApi } from '../../../api/financeApi';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Badge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import { StatCard } from '../../../components/ui/StatCard';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import type { Invoice, Payment } from '../../../types';
import { formatCurrency, formatDate, formatDateTime } from '../../../utils/formatters';

export default function FinancePage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payMethod, setPayMethod] = useState<Payment['method']>('BANK_TRANSFER');

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices'],
    queryFn: financeApi.getInvoices,
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['payments'],
    queryFn: financeApi.getPayments,
  });

  const payMutation = useMutation({
    mutationFn: () => {
      if (!selectedInvoice || !user) throw new Error('Missing invoice');
      return financeApi.recordPayment(selectedInvoice.id, payAmount, payMethod, user);
    },
    onSuccess: (inv) => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
      notify(`Payment recorded for ${inv.invoice_number}`);
      setSelectedInvoice(null);
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  const totalReceivables = invoices
    .filter((i) => i.invoice_type === 'CUSTOMER')
    .reduce((sum, i) => sum + (i.amount - i.paid_amount), 0);

  const totalPayables = invoices
    .filter((i) => i.invoice_type === 'SUPPLIER')
    .reduce((sum, i) => sum + (i.amount - i.paid_amount), 0);

  const totalCollected = payments
    .filter((p) => p.invoice_type === 'CUSTOMER')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finance, Invoices & Liabilities"
        description="Track customer receivables, supplier invoices, recorded payments, and procurement liabilities."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Customer Receivables"
          value={formatCurrency(totalReceivables)}
          subtitle="Open customer invoice balance"
          icon={IndianRupee}
          accent="indigo"
        />
        <StatCard
          title="Supplier Liabilities"
          value={formatCurrency(totalPayables)}
          subtitle="Pending vendor payables"
          icon={Wallet}
          accent="amber"
        />
        <StatCard
          title="Collected Revenue"
          value={formatCurrency(totalCollected)}
          subtitle="Settled customer payments"
          icon={ReceiptIndianRupee}
          accent="emerald"
        />
      </div>

      {/* Invoices Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">Customer & Supplier Invoices</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Invoice #</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Party / Ref</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Paid</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => {
                const balance = inv.amount - inv.paid_amount;
                return (
                  <tr key={inv.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-indigo-700">
                      {inv.invoice_number}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        status={inv.invoice_type}
                        label={inv.invoice_type === 'CUSTOMER' ? 'Customer' : 'Supplier'}
                        tone={inv.invoice_type === 'CUSTOMER' ? 'indigo' : 'amber'}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{inv.party_name}</p>
                      <p className="font-mono text-xs text-slate-400">Ref: {inv.reference_number}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{formatDate(inv.due_date)}</td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {formatCurrency(inv.amount)}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">
                      {formatCurrency(inv.paid_amount)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge status={inv.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {balance > 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedInvoice(inv);
                            setPayAmount(balance);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          Record Payment
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-emerald-600">Settled</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payments Ledger */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">Recent Payments</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Payment #</th>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Party</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Recorded At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-emerald-700">
                    {p.payment_number}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">{p.invoice_number}</td>
                  <td className="px-4 py-3 text-slate-800">{p.party_name}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{p.method.replace('_', ' ')}</td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900">
                    {formatCurrency(p.amount)}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(p.paid_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
        title="Record Payment"
        subtitle={
          selectedInvoice
            ? `${selectedInvoice.invoice_number} — ${selectedInvoice.party_name}`
            : undefined
        }
      >
        {selectedInvoice && (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              Remaining Balance:{' '}
              <strong>{formatCurrency(selectedInvoice.amount - selectedInvoice.paid_amount)}</strong>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Payment Amount (INR)
              </label>
              <input
                type="number"
                min={1}
                max={selectedInvoice.amount - selectedInvoice.paid_amount}
                value={payAmount}
                onChange={(e) => setPayAmount(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Payment Method
              </label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as Payment['method'])}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="UPI">UPI</option>
                <option value="CHEQUE">Cheque</option>
                <option value="CREDIT_CARD">Corporate Card</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => payMutation.mutate()}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Save Payment
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
