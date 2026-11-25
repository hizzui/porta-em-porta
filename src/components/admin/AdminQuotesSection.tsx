import { useMemo, useState } from 'react';
import {
  FileText,
  Kanban,
  List,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AdminQuote, QUOTE_STATUS_META, QuoteStatus } from '../../types/admin';
import { formatBRL } from '../../utils/format';
import { ManualQuoteModal } from './ManualQuoteModal';
import { QuotePrintModal } from './QuotePrintModal';

const STATUS_ORDER: QuoteStatus[] = [
  'NOVO',
  'AGUARDANDO_MEDICAO',
  'NEGOCIANDO',
  'VENDA_FECHADA',
  'CANCELADO',
];

function computeQuoteTotals(quote: AdminQuote) {
  const subtotal = quote.items.reduce(
    (acc, item) => acc + (item.priceOnRequest ? 0 : item.unitPrice * item.quantity),
    0
  );
  const total = Math.max(0, subtotal - quote.discount + quote.deliveryFee);
  return { subtotal, total };
}

function buildAdminQuoteWhatsappUrl(quote: AdminQuote): string {
  const { subtotal, total } = computeQuoteTotals(quote);
  const cleanPhone = quote.customerPhone.replace(/\D/g, '');
  const targetPhone =
    cleanPhone.length >= 10
      ? cleanPhone.startsWith('55')
        ? cleanPhone
        : `55${cleanPhone}`
      : '5592991555350';

  const lines: string[] = [
    `*PORTA EM PORTA — Orçamento ${quote.code}*`,
    `Olá ${quote.customerName}! Segue o resumo atualizado do seu orçamento:`,
    '',
  ];

  quote.items.forEach((item, idx) => {
    lines.push(
      `*${idx + 1}. ${item.name}* (${item.quantity}x)`,
      `   • Medida: ${item.measure || 'Padrão'} | Abertura: ${item.openingSide || 'A confirmar'}`,
      item.specsSummary ? `   • Detalhes: ${item.specsSummary}` : '',
      `   • Valor: ${
        item.priceOnRequest ? 'Sob consulta' : formatBRL(item.unitPrice * item.quantity)
      }`,
      ''
    );
  });

  lines.push(`*Subtotal:* ${formatBRL(subtotal)}`);
  if (quote.deliveryFee > 0) lines.push(`*Entrega/Instalação:* + ${formatBRL(quote.deliveryFee)}`);
  if (quote.discount > 0) lines.push(`*Desconto:* - ${formatBRL(quote.discount)}`);
  lines.push(`*TOTAL FINAL:* ${formatBRL(total)}`);

  if (quote.technicalNotes.trim()) {
    lines.push('', `*Observações:* ${quote.technicalNotes.trim()}`);
  }

  lines.push('', 'Qualquer dúvida estou à disposição para fecharmos!');

  return `https://wa.me/${targetPhone}?text=${encodeURIComponent(lines.filter((l) => l !== undefined).join('\n'))}`;
}

interface AdminQuotesSectionProps {
  externalManualTrigger?: number;
}

export function AdminQuotesSection({ externalManualTrigger = 0 }: AdminQuotesSectionProps) {
  const { quotes, settings, updateQuoteStatus, updateQuoteDetails, deleteQuote } = useStore();

  const [viewMode, setViewMode] = useState<'KANBAN' | 'LIST'>('KANBAN');
  const [query, setQuery] = useState('');
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [printQuote, setPrintQuote] = useState<AdminQuote | null>(null);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [lastTrigger, setLastTrigger] = useState(externalManualTrigger);

  if (externalManualTrigger !== lastTrigger) {
    setLastTrigger(externalManualTrigger);
    setManualModalOpen(true);
  }

  const filteredQuotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quotes;
    return quotes.filter(
      (item) =>
        item.code.toLowerCase().includes(q) ||
        item.customerName.toLowerCase().includes(q) ||
        item.customerPhone.toLowerCase().includes(q) ||
        item.customerNeighborhood.toLowerCase().includes(q)
    );
  }, [quotes, query]);

  const activeQuote = quotes.find((q) => q.id === selectedQuoteId) ?? null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-neutral-950">
            Orçamentos & Atendimento (CRM WhatsApp)
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Capture automaticamente listas enviadas pelo site ou crie orçamentos avulsos de balcão.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setManualModalOpen(true)}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          Gerar Orçamento Avulso (Balcão)
        </button>
      </div>

      {/* Search + View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4">
        <div className="relative min-w-[220px] flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por código ORC, cliente, telefone ou bairro..."
            className="w-full rounded-lg border border-stone-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-amber-600"
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => setViewMode('KANBAN')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
              viewMode === 'KANBAN'
                ? 'bg-white font-semibold text-neutral-950 shadow-xs'
                : 'text-neutral-600 hover:text-neutral-950'
            }`}
          >
            <Kanban className="h-3.5 w-3.5" /> Kanban
          </button>
          <button
            type="button"
            onClick={() => setViewMode('LIST')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
              viewMode === 'LIST'
                ? 'bg-white font-semibold text-neutral-950 shadow-xs'
                : 'text-neutral-600 hover:text-neutral-950'
            }`}
          >
            <List className="h-3.5 w-3.5" /> Lista
          </button>
        </div>
      </div>

      {/* KANBAN VIEW */}
      {viewMode === 'KANBAN' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {STATUS_ORDER.map((status) => {
            const meta = QUOTE_STATUS_META[status];
            const columnItems = filteredQuotes.filter((q) => q.status === status);
            return (
              <div
                key={status}
                className="flex flex-col rounded-xl border border-stone-200 bg-stone-100/70 p-3"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-neutral-900">{meta.label}</span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-neutral-500">
                    {columnItems.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {columnItems.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-stone-300 py-6 text-center text-[11px] text-neutral-400">
                      Sem orçamentos
                    </p>
                  ) : (
                    columnItems.map((q) => {
                      const { total } = computeQuoteTotals(q);
                      return (
                        <div
                          key={q.id}
                          onClick={() => setSelectedQuoteId(q.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') setSelectedQuoteId(q.id);
                          }}
                          className="cursor-pointer rounded-xl border border-stone-200 bg-white p-3.5 transition-colors hover:border-amber-500"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-mono font-bold text-amber-700">{q.code}</span>
                            <span className="text-neutral-500">
                              {q.source === 'SITE' ? 'Site' : 'Balcão'}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-sm font-semibold text-neutral-950">
                            {q.customerName}
                          </p>
                          <p className="truncate text-[11px] text-neutral-500">
                            {q.customerNeighborhood}
                          </p>
                          <p className="mt-2 font-mono text-xs font-bold tabular-nums text-neutral-950">
                            {formatBRL(total)} · {q.items.reduce((a, i) => a + i.quantity, 0)} item(ns)
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 bg-[#FAFAFA] text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                  <th className="py-3 pl-4 pr-3">Código</th>
                  <th className="py-3 px-3">Cliente</th>
                  <th className="py-3 px-3">Origem</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Total</th>
                  <th className="py-3 pl-3 pr-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredQuotes.map((q) => {
                  const { total } = computeQuoteTotals(q);
                  return (
                    <tr key={q.id} className="hover:bg-stone-50">
                      <td className="py-3 pl-4 pr-3 font-mono font-bold text-amber-700">
                        {q.code}
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-neutral-950">{q.customerName}</p>
                        <p className="text-[11px] text-neutral-500">
                          {q.customerPhone} · {q.customerNeighborhood}
                        </p>
                      </td>
                      <td className="py-3 px-3 text-neutral-600">
                        {q.source === 'SITE' ? 'Site (WhatsApp)' : 'Balcão'}
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={q.status}
                          onChange={(e) => updateQuoteStatus(q.id, e.target.value as QuoteStatus)}
                          className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs font-medium outline-none focus:border-amber-600"
                        >
                          {STATUS_ORDER.map((st) => (
                            <option key={st} value={st}>
                              {QUOTE_STATUS_META[st].label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-neutral-950">
                        {formatBRL(total)}
                      </td>
                      <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedQuoteId(q.id)}
                            className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-semibold text-neutral-800 hover:border-amber-600"
                          >
                            Detalhes
                          </button>
                          <button
                            type="button"
                            onClick={() => setPrintQuote(q)}
                            className="rounded-lg border border-stone-300 p-1.5 text-neutral-700 hover:border-amber-600"
                            aria-label="Imprimir ou gerar PDF"
                          >
                            <FileText className="h-4 w-4" />
                          </button>
                          <a
                            href={buildAdminQuoteWhatsappUrl(q)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-500"
                            aria-label="Chamar cliente no WhatsApp"
                          >
                            <MessageCircle className="h-4 w-4" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DETAIL SLIDE-OVER DRAWER FOR SELECTED QUOTE */}
      {activeQuote && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detalhes do orçamento ${activeQuote.code}`}
          className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
        >
          <div className="flex h-full w-full max-w-xl flex-col bg-[#FAFAFA] shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-800 bg-[#111111] px-5 py-4 text-white">
              <div>
                <p className="font-mono text-xs font-bold text-amber-400">
                  {activeQuote.code} · {activeQuote.source === 'SITE' ? 'Capturado do Site' : 'Balcão'}
                </p>
                <h2 className="font-display text-base font-semibold">{activeQuote.customerName}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedQuoteId(null)}
                aria-label="Fechar detalhes"
                className="rounded-lg p-1.5 text-neutral-300 hover:bg-neutral-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {/* Status Selector */}
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Etapa do Atendimento
                </label>
                <select
                  value={activeQuote.status}
                  onChange={(e) =>
                    updateQuoteStatus(activeQuote.id, e.target.value as QuoteStatus)
                  }
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-amber-600"
                >
                  {STATUS_ORDER.map((st) => (
                    <option key={st} value={st}>
                      {QUOTE_STATUS_META[st].label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Dados do Cliente */}
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-600">
                    Nome do Cliente
                  </label>
                  <input
                    type="text"
                    value={activeQuote.customerName}
                    onChange={(e) =>
                      updateQuoteDetails(activeQuote.id, { customerName: e.target.value })
                    }
                    className="w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm outline-none focus:border-amber-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-600">
                    Telefone / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={activeQuote.customerPhone}
                    onChange={(e) =>
                      updateQuoteDetails(activeQuote.id, { customerPhone: e.target.value })
                    }
                    className="w-full rounded-lg border border-stone-300 px-3 py-1.5 font-mono text-sm outline-none focus:border-amber-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-neutral-600">
                    Bairro / Endereço
                  </label>
                  <input
                    type="text"
                    value={activeQuote.customerNeighborhood}
                    onChange={(e) =>
                      updateQuoteDetails(activeQuote.id, { customerNeighborhood: e.target.value })
                    }
                    className="w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm outline-none focus:border-amber-600"
                  />
                </div>
              </div>

              {/* Itens do Orçamento */}
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Itens e Medidas Escolhidas
                </h3>
                <div className="mt-3 divide-y divide-stone-100">
                  {activeQuote.items.map((item, idx) => (
                    <div key={idx} className="py-3 text-xs">
                      <div className="flex justify-between gap-2">
                        <p className="font-semibold text-neutral-950">
                          {item.quantity}× {item.name}
                        </p>
                        <span className="shrink-0 font-mono font-bold tabular-nums">
                          {item.priceOnRequest
                            ? 'Sob consulta'
                            : formatBRL(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-neutral-600">
                        Medida: {item.measure || 'Padrão'} · Abertura: {item.openingSide || 'N/A'}
                      </p>
                      {item.specsSummary && (
                        <p className="mt-0.5 text-neutral-500">{item.specsSummary}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Desconto, Frete/Instalação e Observações Técnicas */}
              <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-neutral-700">
                      Desconto (R$)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={activeQuote.discount}
                      onChange={(e) =>
                        updateQuoteDetails(activeQuote.id, {
                          discount: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full rounded-lg border border-stone-300 px-3 py-1.5 font-mono text-sm outline-none focus:border-amber-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-neutral-700">
                      Entrega / Instalação (R$)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={activeQuote.deliveryFee}
                      onChange={(e) =>
                        updateQuoteDetails(activeQuote.id, {
                          deliveryFee: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full rounded-lg border border-stone-300 px-3 py-1.5 font-mono text-sm outline-none focus:border-amber-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Observações Técnicas (Ex: parede drywall, agendar visita)
                  </label>
                  <textarea
                    rows={3}
                    value={activeQuote.technicalNotes}
                    onChange={(e) =>
                      updateQuoteDetails(activeQuote.id, { technicalNotes: e.target.value })
                    }
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs outline-none focus:border-amber-600"
                  />
                </div>

                <div className="flex items-center justify-between border-t border-stone-100 pt-3 text-sm font-bold text-neutral-950">
                  <span>Total Atualizado</span>
                  <span className="font-mono text-lg tabular-nums">
                    {formatBRL(computeQuoteTotals(activeQuote).total)}
                  </span>
                </div>
              </div>
            </div>

            {/* 1-Click Actions Footer */}
            <div className="space-y-2 border-t border-stone-200 bg-white p-5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <a
                  href={buildAdminQuoteWhatsappUrl(activeQuote)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chamar no WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setPrintQuote(activeQuote)}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#111111] px-4 py-2.5 text-xs font-semibold text-amber-400 transition-colors hover:bg-neutral-800"
                >
                  <FileText className="h-4 w-4" />
                  Gerar PDF / Imprimir Orçamento
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  deleteQuote(activeQuote.id);
                  setSelectedQuoteId(null);
                }}
                className="flex w-full items-center justify-center gap-1 pt-1 text-xs font-medium text-neutral-400 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" /> Excluir orçamento
              </button>
            </div>
          </div>
        </div>
      )}

      <ManualQuoteModal
        open={manualModalOpen}
        onClose={() => setManualModalOpen(false)}
        onCreated={(id) => setSelectedQuoteId(id)}
      />

      <QuotePrintModal
        quote={printQuote}
        settings={settings}
        onClose={() => setPrintQuote(null)}
      />
    </div>
  );
}
