import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bot, Check, Send, ShieldCheck, Sparkles, User as UserIcon, X } from 'lucide-react';
import { aiApi } from '../../../api/aiApi';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Badge } from '../../../components/ui/Badge';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { formatDateTime } from '../../../utils/formatters';

const SUGGESTED_PROMPTS = [
  'Why is production order PO-102 delayed?',
  'Which raw materials will run out this week?',
  'Show all delayed purchase orders.',
  'Which supplier has the lowest lead time for Raw Material X?',
  'Show pending approvals for the purchase manager.',
];

export default function AiAssistantPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [prompt, setPrompt] = useState('');

  const { data: messages = [] } = useQuery({
    queryKey: ['ai-messages'],
    queryFn: aiApi.getMessages,
  });

  const askMutation = useMutation({
    mutationFn: (question: string) => aiApi.ask(question),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-messages'] });
      setPrompt('');
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  const reviewMutation = useMutation({
    mutationFn: ({
      messageId,
      decision,
    }: {
      messageId: string;
      decision: 'APPROVED' | 'REJECTED';
    }) => {
      if (!user) throw new Error('Not signed in');
      return aiApi.reviewRecommendation(messageId, decision, user);
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ['ai-messages'] });
      queryClient.invalidateQueries({ queryKey: ['purchase-requisitions'] });
      queryClient.invalidateQueries({ queryKey: ['production-orders'] });
      queryClient.invalidateQueries({ queryKey: ['audit-logs'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
      notify(
        vars.decision === 'APPROVED'
          ? 'AI recommendation approved, executed, and logged to Audit Trail'
          : 'AI recommendation rejected and logged',
        vars.decision === 'APPROVED' ? 'success' : 'info'
      );
    },
    onError: (err: Error) => notify(err.message, 'error'),
  });

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    const q = prompt.trim();
    if (!q || askMutation.isPending) return;
    askMutation.mutate(q);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Operations Assistant"
        description="Query real-time ERP bottlenecks, inventory risks, and supplier metrics. Every AI-proposed action requires explicit human approval."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Chat Thread */}
        <div className="flex h-[650px] flex-col rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-8">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">SmartERP Copilot</p>
                <p className="text-[11px] text-slate-500">
                  Read-only RAG · Human-in-the-Loop Execution Gate
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" /> Safe Mode Active
            </span>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.map((msg) => {
              const isUser = msg.sender === 'USER';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      isUser ? 'bg-slate-900 text-white' : 'bg-indigo-100 text-indigo-700'
                    }`}
                  >
                    {isUser ? <UserIcon className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>

                  <div className={`max-w-[85%] space-y-2.5 ${isUser ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        isUser
                          ? 'bg-indigo-600 text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-800'
                      }`}
                    >
                      <p>{msg.content}</p>
                      {msg.highlights && msg.highlights.length > 0 && (
                        <ul className="mt-2.5 space-y-1 border-t border-slate-200/70 pt-2 text-xs text-slate-600">
                          {msg.highlights.map((h) => (
                            <li key={h} className="flex items-start gap-1.5">
                              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {msg.recommendation && (
                      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700">
                            <Sparkles className="h-3.5 w-3.5" />
                            Recommended Action
                          </span>
                          <Badge status={msg.recommendation.status} />
                        </div>
                        <p className="mt-1.5 text-sm font-bold text-slate-900">
                          {msg.recommendation.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-600">{msg.recommendation.summary}</p>
                        <p className="mt-1.5 text-[11px] font-medium text-slate-500">
                          Impact: {msg.recommendation.impact_note}
                        </p>

                        {msg.recommendation.status === 'PENDING' ? (
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                reviewMutation.mutate({ messageId: msg.id, decision: 'APPROVED' })
                              }
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Approve & Execute
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                reviewMutation.mutate({ messageId: msg.id, decision: 'REJECTED' })
                              }
                              className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <p className="mt-2 text-xs text-slate-600">
                            Reviewed by <strong>{msg.recommendation.reviewed_by}</strong> on{' '}
                            {formatDateTime(msg.recommendation.reviewed_at ?? '')}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleSend}
            className="flex items-center gap-2.5 border-t border-slate-100 p-4"
          >
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask about PO-102 shortages, delayed orders, low stock, or suppliers..."
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!prompt.trim() || askMutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              Ask
            </button>
          </form>
        </div>

        {/* Suggested Prompts & Safety Rules */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-slate-900">Quick ERP Queries</h2>
            <p className="mt-1 text-xs text-slate-500">
              Click any prompt to query live inventory, BOMs, and orders.
            </p>
            <div className="mt-3 space-y-2">
              {SUGGESTED_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => askMutation.mutate(q)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-900"
                >
                  “{q}”
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
            <h3 className="text-sm font-semibold text-amber-900">Human-in-the-Loop Governance</h3>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs text-amber-900/80">
              <li>AI inspects live ERP inventory, BOM, PO, and supplier records.</li>
              <li>AI proposes a structured action with quantified impact.</li>
              <li>Authorized user explicitly clicks Approve or Reject.</li>
              <li>Executed actions are permanently recorded in the Audit Trail.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
