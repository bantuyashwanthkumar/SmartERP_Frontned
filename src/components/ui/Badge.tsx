import { statusLabel } from '../../utils/formatters';

type Tone = 'slate' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'sky';

const STATUS_TONE: Record<string, Tone> = {
  APPROVED: 'emerald',
  PASSED: 'emerald',
  COMPLETED: 'emerald',
  PAID: 'emerald',
  RECEIVED: 'emerald',
  READY_TO_SHIP: 'emerald',
  INVOICED: 'indigo',
  CONVERTED_TO_PO: 'indigo',
  ALLOCATED: 'sky',
  RELEASED: 'sky',
  SHIPPED: 'sky',
  CONFIRMED: 'sky',
  SENT_TO_SUPPLIER: 'sky',
  QUALITY_CHECK: 'indigo',
  IN_PROGRESS: 'sky',
  RUNNING: 'sky',
  PENDING_APPROVAL: 'amber',
  PENDING: 'amber',
  PARTIAL: 'amber',
  PLANNED: 'slate',
  CREATED: 'slate',
  DRAFT: 'slate',
  QUEUED: 'slate',
  UNPAID: 'amber',
  PRODUCTION_REQUIRED: 'amber',
  WAITING_MATERIALS: 'rose',
  REJECTED: 'rose',
  FAILED: 'rose',
  OVERDUE: 'rose',
  DELAYED: 'rose',
  HOLD: 'rose',
  LOW_STOCK: 'rose',
};

const TONE_CLASSES: Record<Tone, string> = {
  slate: 'bg-slate-100 text-slate-700 ring-slate-200',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  sky: 'bg-sky-50 text-sky-700 ring-sky-200',
};

export function Badge({
  status,
  label,
  tone,
}: {
  status: string;
  label?: string;
  tone?: Tone;
}) {
  const resolvedTone = tone ?? STATUS_TONE[status] ?? 'slate';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONE_CLASSES[resolvedTone]}`}
    >
      {label ?? statusLabel(status)}
    </span>
  );
}
