import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Edit3,
  History,
  Package,
  PackagePlus,
  Plus,
  Search,
  Trash2,
  Truck,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CATEGORY_LABELS } from '../../data/products';
import {
  INCOMING_DELIVERY_STATUS_META,
  IncomingDelivery,
} from '../../types/admin';
import { IncomingDeliveryModal } from './IncomingDeliveryModal';
import { TooltipHelp } from './TooltipHelp';

function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function formatShortDate(isoDate: string): string {
  const date = parseLocalDate(isoDate);
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

function formatFullDate(isoDate: string): string {
  const date = parseLocalDate(isoDate);
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function getDateUrgency(isoDate: string): {
  label: string;
  toneClass: string;
  diffDays: number;
} {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = parseLocalDate(isoDate);
  target.setHours(0, 0, 0, 0);
  const diffDays = Math.round((target.getTime() - today.getTime()) / 86_400_000);

  if (diffDays < 0) {
    return {
      label: `Atrasado (${Math.abs(diffDays)}d)`,
      toneClass: 'text-red-700 bg-red-50 border-red-200',
      diffDays,
    };
  }
  if (diffDays === 0) {
    return {
      label: 'Chega hoje',
      toneClass: 'text-emerald-800 bg-emerald-50 border-emerald-200',
      diffDays,
    };
  }
  if (diffDays === 1) {
    return {
      label: 'Chega amanhã',
      toneClass: 'text-amber-900 bg-amber-50 border-amber-200',
      diffDays,
    };
  }
  return {
    label: `Em ${diffDays} dias`,
    toneClass: 'text-neutral-700 bg-stone-100 border-stone-200',
    diffDays,
  };
}

export function AdminStockSection() {
  const {
    products,
    stockMovements,
    incomingDeliveries,
    adjustStock,
    updateIncomingDeliveryStatus,
    receiveIncomingDelivery,
    deleteIncomingDelivery,
  } = useStore();

  const [activeTab, setActiveTab] = useState<'POSITION' | 'RECEIVING'>('POSITION');
  const [reasonInput, setReasonInput] = useState('');
  const [customQty, setCustomQty] = useState<Record<string, string>>({});
  const [onlyAlerts, setOnlyAlerts] = useState(false);

  // Incoming deliveries modal & state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDelivery, setEditingDelivery] = useState<IncomingDelivery | null>(null);
  const [preselectedProductId, setPreselectedProductId] = useState<string | undefined>(undefined);
  const [deliveryFilter, setDeliveryFilter] = useState<'PENDING' | 'ALL' | 'RECEIVED'>('PENDING');
  const [deliveryQuery, setDeliveryQuery] = useState('');
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [confirmQtyInput, setConfirmQtyInput] = useState<string>('');
  const [closePartial, setClosePartial] = useState(false);

  // Map productId -> { pendingQty, nextDate, count }
  const incomingByProduct = useMemo(() => {
    const map = new Map<
      string,
      { pendingQty: number; nextDate: string | null; count: number }
    >();

    for (const del of incomingDeliveries) {
      if (del.status !== 'AGENDADO' && del.status !== 'EM_TRANSITO') continue;
      const remaining = Math.max(0, del.expectedQuantity - del.receivedQuantity);
      if (remaining <= 0) continue;

      const current = map.get(del.productId) ?? {
        pendingQty: 0,
        nextDate: null,
        count: 0,
      };
      const nextDate =
        !current.nextDate || del.expectedDate < current.nextDate
          ? del.expectedDate
          : current.nextDate;

      map.set(del.productId, {
        pendingQty: current.pendingQty + remaining,
        nextDate,
        count: current.count + 1,
      });
    }
    return map;
  }, [incomingDeliveries]);

  const pendingDeliveries = useMemo(
    () =>
      incomingDeliveries
        .filter((d) => d.status === 'AGENDADO' || d.status === 'EM_TRANSITO')
        .sort((a, b) => a.expectedDate.localeCompare(b.expectedDate)),
    [incomingDeliveries]
  );

  const totalPhysicalUnits = products.reduce((acc, p) => acc + p.stockQuantity, 0);
  const totalIncomingUnits = pendingDeliveries.reduce(
    (acc, d) => acc + Math.max(0, d.expectedQuantity - d.receivedQuantity),
    0
  );
  const nextDelivery = pendingDeliveries[0] ?? null;

  const criticalWithoutReplenishment = products.filter((p) => {
    const incoming = incomingByProduct.get(p.id)?.pendingQty ?? 0;
    return p.stockQuantity + incoming <= p.minStockAlert;
  });

  const sortedProducts = [...products]
    .filter((p) => (!onlyAlerts ? true : p.stockQuantity <= p.minStockAlert))
    .sort((a, b) => a.stockQuantity - b.stockQuantity);

  const filteredDeliveries = useMemo(() => {
    const q = deliveryQuery.trim().toLowerCase();
    return incomingDeliveries
      .filter((d) => {
        if (deliveryFilter === 'PENDING') {
          if (d.status !== 'AGENDADO' && d.status !== 'EM_TRANSITO') return false;
        } else if (deliveryFilter === 'RECEIVED') {
          if (d.status !== 'RECEBIDO') return false;
        }
        if (
          q &&
          !d.productName.toLowerCase().includes(q) &&
          !d.productSku.toLowerCase().includes(q) &&
          !d.supplierName.toLowerCase().includes(q) &&
          !d.code.toLowerCase().includes(q) &&
          !d.invoiceOrOrderRef.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const aPending = a.status === 'AGENDADO' || a.status === 'EM_TRANSITO';
        const bPending = b.status === 'AGENDADO' || b.status === 'EM_TRANSITO';
        if (aPending && !bPending) return -1;
        if (!aPending && bPending) return 1;
        return a.expectedDate.localeCompare(b.expectedDate);
      });
  }, [incomingDeliveries, deliveryFilter, deliveryQuery]);

  const handleMove = (productId: string, type: 'ENTRADA' | 'SAIDA', qtyOverride?: number) => {
    const qty = qtyOverride ?? Math.max(1, parseInt(customQty[productId] || '1', 10) || 1);
    const reason =
      reasonInput.trim() ||
      (type === 'ENTRADA' ? 'Chegada de fornecedor' : 'Venda fechada / Retirada');
    adjustStock(productId, type, qty, reason);
  };

  const openScheduleModal = (productId?: string) => {
    setEditingDelivery(null);
    setPreselectedProductId(productId);
    setModalOpen(true);
  };

  const openEditDelivery = (delivery: IncomingDelivery) => {
    setEditingDelivery(delivery);
    setPreselectedProductId(undefined);
    setModalOpen(true);
  };

  const startConfirmReceipt = (delivery: IncomingDelivery) => {
    const remaining = Math.max(1, delivery.expectedQuantity - delivery.receivedQuantity);
    setConfirmingId(delivery.id);
    setConfirmQtyInput(String(remaining));
    setClosePartial(false);
  };

  const handleConfirmReceipt = (delivery: IncomingDelivery) => {
    const qty = Math.max(1, parseInt(confirmQtyInput, 10) || 0);
    receiveIncomingDelivery(delivery.id, qty, closePartial);
    setConfirmingId(null);
  };

  const zeroCount = products.filter((p) => p.stockQuantity === 0).length;
  const lowCount = products.filter(
    (p) => p.stockQuantity > 0 && p.stockQuantity <= p.minStockAlert
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-neutral-950">
            Controle de Estoque & Recebimentos
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Acompanhe o saldo físico, materiais a receber de fornecedores (quando e quanto chega) e
            o estoque projetado.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openScheduleModal()}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-neutral-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Agendar Recebimento</span>
          </button>
        </div>
      </div>

      {/* 4 KPIs de Visibilidade de Estoque + Recebimentos */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Estoque Físico Atual
            </span>
            <Package className="h-4 w-4 text-neutral-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-neutral-950">
            {totalPhysicalUnits} un.
          </p>
          <p className="mt-0.5 text-xs text-neutral-500 tabular-nums">
            em {products.length} itens cadastrados
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('RECEIVING')}
          className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 text-left transition-colors hover:border-sky-400"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-900">
              Materiais a Receber
            </span>
            <Truck className="h-4 w-4 text-sky-700" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-sky-950">
            +{totalIncomingUnits} un.
          </p>
          <p className="mt-0.5 text-xs font-medium text-sky-800 tabular-nums">
            {pendingDeliveries.length} entrega(s) prevista(s) · Total projetado:{' '}
            <strong>{totalPhysicalUnits + totalIncomingUnits} un.</strong>
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('RECEIVING')}
          className="rounded-xl border border-stone-200 bg-white p-4 text-left transition-colors hover:border-amber-500"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Próxima Chegada
            </span>
            <CalendarClock className="h-4 w-4 text-amber-600" />
          </div>
          {nextDelivery ? (
            <>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-bold tabular-nums text-neutral-950">
                  {formatShortDate(nextDelivery.expectedDate)}
                </span>
                <span className="text-xs font-semibold text-amber-700">
                  {getDateUrgency(nextDelivery.expectedDate).label}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-neutral-600">
                +{Math.max(0, nextDelivery.expectedQuantity - nextDelivery.receivedQuantity)} un. ·{' '}
                {nextDelivery.productName}
              </p>
            </>
          ) : (
            <>
              <p className="mt-2 font-display text-lg font-bold text-neutral-500">
                Nenhuma prevista
              </p>
              <p className="mt-0.5 text-xs text-neutral-500">Clique para agendar um pedido</p>
            </>
          )}
        </button>

        <div
          className={`rounded-xl border p-4 ${
            criticalWithoutReplenishment.length > 0
              ? 'border-red-200 bg-red-50/60'
              : 'border-emerald-200 bg-emerald-50/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
              Críticos s/ Reposição
            </span>
            <AlertTriangle
              className={`h-4 w-4 ${
                criticalWithoutReplenishment.length > 0 ? 'text-red-600' : 'text-emerald-600'
              }`}
            />
          </div>
          <p
            className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
              criticalWithoutReplenishment.length > 0 ? 'text-red-700' : 'text-emerald-800'
            }`}
          >
            {criticalWithoutReplenishment.length}
          </p>
          <p className="mt-0.5 text-xs text-neutral-700">
            {criticalWithoutReplenishment.length > 0
              ? 'Abaixo do mínimo mesmo somando o que vai chegar'
              : 'Todos os itens críticos já têm reposição a caminho'}
          </p>
        </div>
      </div>

      {/* Sub-abas: Posição & Projetado | Agenda de Recebimentos */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
        <div role="tablist" className="flex items-center gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'POSITION'}
            onClick={() => setActiveTab('POSITION')}
            className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'POSITION'
                ? 'bg-[#111111] text-amber-400'
                : 'border border-stone-300 bg-white text-neutral-700 hover:border-amber-600'
            }`}
          >
            <Package className="h-4 w-4" />
            <span>Posição de Estoque & Projetado</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'RECEIVING'}
            onClick={() => setActiveTab('RECEIVING')}
            className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'RECEIVING'
                ? 'bg-[#111111] text-amber-400'
                : 'border border-stone-300 bg-white text-neutral-700 hover:border-amber-600'
            }`}
          >
            <Truck className="h-4 w-4" />
            <span>Agenda de Recebimentos</span>
            {pendingDeliveries.length > 0 && (
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                  activeTab === 'RECEIVING'
                    ? 'bg-amber-500 text-neutral-950'
                    : 'bg-sky-600 text-white'
                }`}
              >
                {pendingDeliveries.length}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'POSITION' && (
          <button
            type="button"
            onClick={() => setOnlyAlerts((v) => !v)}
            className={`inline-flex min-h-9 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              onlyAlerts
                ? 'border-amber-600 bg-amber-50 text-amber-900'
                : 'border-stone-300 bg-white text-neutral-800 hover:border-amber-600'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            <span>
              Só Alertas ({zeroCount} zerados · {lowCount} baixos)
            </span>
          </button>
        )}
      </div>

      {/* TAB 1: POSIÇÃO DE ESTOQUE (FÍSICO + A RECEBER + PROJETADO) + HISTÓRICO */}
      {activeTab === 'POSITION' && (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-stone-200 bg-white p-4">
            <Package className="h-4 w-4 shrink-0 text-amber-600" />
            <label className="text-xs font-semibold text-neutral-700 whitespace-nowrap">
              Motivo / NF da movimentação manual (opcional):
            </label>
            <input
              type="text"
              value={reasonInput}
              onChange={(e) => setReasonInput(e.target.value)}
              placeholder="Ex: Chegada NF-8821 ou Venda Balcão #ORC-2405"
              className="min-w-[220px] flex-1 rounded-lg border border-stone-300 px-3 py-1.5 text-sm outline-none focus:border-amber-600"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Tabela de Estoque com Físico + A Receber + Projetado */}
            <div className="overflow-hidden rounded-xl border border-stone-200 bg-white lg:col-span-8">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-[#FAFAFA] text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                      <th className="py-3 pl-4 pr-3">Item / SKU</th>
                      <th className="py-3 px-2 text-right">Físico</th>
                      <th className="py-3 px-2 text-right">
                        <span className="inline-flex items-center justify-end">
                          A Receber
                          <TooltipHelp text="Soma dos pedidos já feitos a fornecedores que ainda vão chegar para este material, com a data prevista mais próxima." />
                        </span>
                      </th>
                      <th className="py-3 px-2 text-right">
                        <span className="inline-flex items-center justify-end">
                          Projetado
                          <TooltipHelp text="Físico Atual + A Receber. Mostra com quantas unidades o depósito ficará assim que as entregas chegarem." />
                        </span>
                      </th>
                      <th className="py-3 pl-3 pr-4 text-right">Entrada / Saída</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {sortedProducts.map((p) => {
                      const incoming = incomingByProduct.get(p.id);
                      const pendingQty = incoming?.pendingQty ?? 0;
                      const projectedQty = p.stockQuantity + pendingQty;
                      const isZero = p.stockQuantity === 0;
                      const isLow = p.stockQuantity > 0 && p.stockQuantity <= p.minStockAlert;
                      const projectedStillLow = projectedQty <= p.minStockAlert;

                      return (
                        <tr
                          key={p.id}
                          className={
                            isZero
                              ? 'bg-red-50/45'
                              : isLow
                              ? 'bg-amber-50/35'
                              : 'hover:bg-stone-50/70'
                          }
                        >
                          <td className="py-3 pl-4 pr-3">
                            <p className="font-semibold text-neutral-950">{p.name}</p>
                            <p className="mt-0.5 text-[11px] text-neutral-500">
                              <span className="font-mono">{p.sku}</span> ·{' '}
                              {CATEGORY_LABELS[p.category]} · Mín.{' '}
                              <span className="font-mono">{p.minStockAlert}</span>
                            </p>
                          </td>

                          {/* Saldo Físico */}
                          <td className="py-3 px-2 text-right whitespace-nowrap">
                            <span
                              className={`font-mono text-sm font-bold tabular-nums ${
                                isZero
                                  ? 'text-red-700'
                                  : isLow
                                  ? 'text-amber-700'
                                  : 'text-neutral-950'
                              }`}
                            >
                              {p.stockQuantity} un.
                            </span>
                            {isZero && (
                              <p className="text-[10px] font-bold uppercase text-red-700">Zerado</p>
                            )}
                            {isLow && (
                              <p className="text-[10px] font-bold uppercase text-amber-700">
                                Baixo
                              </p>
                            )}
                          </td>

                          {/* A Receber + Próxima Data */}
                          <td className="py-3 px-2 text-right whitespace-nowrap">
                            {pendingQty > 0 && incoming?.nextDate ? (
                              <button
                                type="button"
                                onClick={() => setActiveTab('RECEIVING')}
                                className="text-right hover:underline"
                                title="Ver detalhes na Agenda de Recebimentos"
                              >
                                <span className="font-mono text-xs font-bold tabular-nums text-sky-700">
                                  +{pendingQty} un.
                                </span>
                                <p className="font-mono text-[10px] text-sky-800">
                                  prev. {formatShortDate(incoming.nextDate)}
                                </p>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => openScheduleModal(p.id)}
                                className="inline-flex items-center gap-1 rounded-md border border-dashed border-stone-300 px-2 py-1 text-[10px] font-semibold text-neutral-500 hover:border-amber-500 hover:text-amber-700"
                              >
                                <PackagePlus className="h-3 w-3" />
                                Agendar
                              </button>
                            )}
                          </td>

                          {/* Estoque Projetado */}
                          <td className="py-3 px-2 text-right whitespace-nowrap">
                            <span
                              className={`font-mono text-sm font-bold tabular-nums ${
                                projectedStillLow ? 'text-red-700' : 'text-emerald-700'
                              }`}
                            >
                              {projectedQty} un.
                            </span>
                            <p className="text-[10px] text-neutral-500">
                              {projectedStillLow ? 'Pedir mais' : 'Coberto'}
                            </p>
                          </td>

                          {/* Movimentação Rápida */}
                          <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <input
                                type="number"
                                min="1"
                                value={customQty[p.id] ?? '1'}
                                onChange={(e) =>
                                  setCustomQty((prev) => ({ ...prev, [p.id]: e.target.value }))
                                }
                                aria-label={`Quantidade para movimentar ${p.name}`}
                                className="w-12 rounded-md border border-stone-300 bg-white px-1.5 py-1 text-center font-mono text-xs outline-none focus:border-amber-600"
                              />
                              <button
                                type="button"
                                onClick={() => handleMove(p.id, 'ENTRADA')}
                                title="Entrada imediata no estoque"
                                className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500"
                              >
                                <ArrowDownLeft className="h-3.5 w-3.5" /> +
                              </button>
                              <button
                                type="button"
                                disabled={p.stockQuantity === 0}
                                onClick={() => handleMove(p.id, 'SAIDA')}
                                title="Saída imediata do estoque"
                                className="inline-flex items-center gap-1 rounded-md bg-neutral-900 px-2 py-1.5 text-[11px] font-semibold text-white hover:bg-neutral-700 disabled:opacity-40"
                              >
                                <ArrowUpRight className="h-3.5 w-3.5 text-amber-400" /> -
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Histórico de Movimentações */}
            <div className="rounded-xl border border-stone-200 bg-white p-5 lg:col-span-4">
              <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
                <History className="h-4 w-4 text-amber-600" />
                <h2 className="font-display text-sm font-semibold text-neutral-950">
                  Histórico de Movimentações
                </h2>
              </div>

              <div className="mt-4 max-h-[540px] space-y-3 overflow-y-auto pr-1">
                {stockMovements.length === 0 ? (
                  <p className="py-8 text-center text-xs text-neutral-400">
                    Nenhuma movimentação registrada ainda.
                  </p>
                ) : (
                  stockMovements.map((mov) => (
                    <div
                      key={mov.id}
                      className="rounded-lg border border-stone-200 bg-[#FAFAFA] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-bold uppercase tracking-wider ${
                            mov.type === 'ENTRADA' ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {mov.type === 'ENTRADA'
                            ? `+${mov.quantity} Entrada`
                            : `-${mov.quantity} Saída`}
                        </span>
                        <span className="font-mono text-[10px] text-neutral-500">
                          {new Date(mov.createdAt).toLocaleString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-neutral-950">{mov.productName}</p>
                      <p className="mt-0.5 text-[11px] text-neutral-600">{mov.reason}</p>
                      <p className="mt-1 font-mono text-[10px] text-neutral-500">
                        Saldo: {mov.previousStock} → <strong>{mov.newStock} un.</strong>
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* TAB 2: AGENDA DE RECEBIMENTOS PREVISTOS (QUANDO E QUANTO VAI CHEGAR) */}
      {activeTab === 'RECEIVING' && (
        <div className="space-y-4">
          {/* Barra de filtro e busca */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4">
            <div className="relative min-w-[220px] max-w-md flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                value={deliveryQuery}
                onChange={(e) => setDeliveryQuery(e.target.value)}
                placeholder="Buscar material, fornecedor, NF ou código REC..."
                className="w-full rounded-lg border border-stone-300 bg-[#FAFAFA] py-2 pl-9 pr-3 text-sm outline-none focus:border-amber-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'PENDING', label: `A Receber (${pendingDeliveries.length})` },
                  {
                    id: 'RECEIVED',
                    label: `Já Recebidos (${
                      incomingDeliveries.filter((d) => d.status === 'RECEBIDO').length
                    })`,
                  },
                  { id: 'ALL', label: `Todos (${incomingDeliveries.length})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setDeliveryFilter(f.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    deliveryFilter === f.id
                      ? 'bg-[#111111] text-amber-400'
                      : 'border border-stone-200 bg-white text-neutral-700 hover:border-amber-500'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredDeliveries.length === 0 ? (
            <div className="rounded-xl border border-stone-200 bg-white px-6 py-12 text-center">
              <Truck className="mx-auto h-8 w-8 text-neutral-300" />
              <p className="mt-3 font-display text-sm font-semibold text-neutral-900">
                Nenhum recebimento encontrado neste filtro
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Agende os materiais comprados de fornecedores para saber exatamente quando chegam e
                qual será seu estoque projetado.
              </p>
              <button
                type="button"
                onClick={() => openScheduleModal()}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-neutral-950 hover:bg-amber-400"
              >
                <Plus className="h-4 w-4" />
                Agendar Novo Recebimento
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredDeliveries.map((del) => {
                const statusMeta = INCOMING_DELIVERY_STATUS_META[del.status];
                const isPending = del.status === 'AGENDADO' || del.status === 'EM_TRANSITO';
                const remaining = Math.max(0, del.expectedQuantity - del.receivedQuantity);
                const urgency = getDateUrgency(del.expectedDate);
                const linkedProduct = products.find((p) => p.id === del.productId);
                const isConfirming = confirmingId === del.id;

                return (
                  <div
                    key={del.id}
                    className="rounded-xl border border-stone-200 bg-white p-5 transition-colors hover:border-stone-300"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      {/* Informações principais */}
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-neutral-950">
                            {del.code}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                          {isPending && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${urgency.toneClass}`}
                            >
                              <CalendarClock className="h-3 w-3" />
                              {urgency.label} · {formatFullDate(del.expectedDate)}
                            </span>
                          )}
                          {del.status === 'RECEBIDO' && del.receivedAt && (
                            <span className="font-mono text-[11px] text-emerald-700">
                              Recebido em{' '}
                              {new Date(del.receivedAt).toLocaleDateString('pt-BR')}
                            </span>
                          )}
                        </div>

                        <h3 className="font-display text-base font-semibold text-neutral-950">
                          {del.productName}
                        </h3>

                        <p className="text-xs text-neutral-600">
                          Fornecedor: <strong className="text-neutral-900">{del.supplierName}</strong>
                          {del.invoiceOrOrderRef && (
                            <>
                              {' '}
                              · Ref/NF:{' '}
                              <span className="font-mono font-semibold text-neutral-800">
                                {del.invoiceOrOrderRef}
                              </span>
                            </>
                          )}{' '}
                          · SKU <span className="font-mono">{del.productSku}</span>
                        </p>

                        {del.notes && (
                          <p className="rounded-lg bg-[#FAFAFA] px-3 py-2 text-xs text-neutral-600">
                            {del.notes}
                          </p>
                        )}
                      </div>

                      {/* Quantidade & Impacto no Estoque */}
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <div className="rounded-xl border border-stone-200 bg-[#FAFAFA] px-4 py-2.5 text-right">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                            {isPending ? 'Quantidade a Receber' : 'Total Recebido'}
                          </p>
                          <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-neutral-950">
                            {isPending ? `+${remaining} un.` : `${del.receivedQuantity} un.`}
                          </p>
                          {del.receivedQuantity > 0 && isPending && (
                            <p className="font-mono text-[10px] text-sky-700 tabular-nums">
                              Já chegou: {del.receivedQuantity} de {del.expectedQuantity} un.
                            </p>
                          )}
                          {linkedProduct && isPending && (
                            <p className="mt-0.5 font-mono text-[10px] text-neutral-600 tabular-nums">
                              Estoque: {linkedProduct.stockQuantity} →{' '}
                              <strong className="text-emerald-700">
                                {linkedProduct.stockQuantity + remaining} un.
                              </strong>
                            </p>
                          )}
                        </div>

                        {/* Botões de ação */}
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {isPending && !isConfirming && (
                            <>
                              <button
                                type="button"
                                onClick={() => startConfirmReceipt(del)}
                                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Confirmar Chegada
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  updateIncomingDeliveryStatus(
                                    del.id,
                                    del.status === 'AGENDADO' ? 'EM_TRANSITO' : 'AGENDADO'
                                  )
                                }
                                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-700 hover:border-sky-500 hover:text-sky-800 whitespace-nowrap"
                              >
                                <Truck className="h-3.5 w-3.5" />
                                {del.status === 'AGENDADO'
                                  ? 'Marcar Em Trânsito'
                                  : 'Voltar p/ Agendado'}
                              </button>

                              <button
                                type="button"
                                onClick={() => openEditDelivery(del)}
                                aria-label={`Editar recebimento ${del.code}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-300 text-neutral-600 hover:border-amber-600 hover:text-amber-700"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}

                          <button
                            type="button"
                            onClick={() => deleteIncomingDelivery(del.id)}
                            aria-label={`Excluir recebimento ${del.code}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-neutral-400 hover:border-red-300 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Painel inline de Confirmação de Chegada (Total ou Parcial) */}
                    {isConfirming && (
                      <div className="mt-4 flex flex-wrap items-end justify-between gap-4 rounded-xl border border-emerald-300 bg-emerald-50/70 p-4">
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-emerald-950">
                            Confirmar entrada no estoque físico ({del.code})
                          </p>
                          <div className="flex flex-wrap items-center gap-3">
                            <label className="flex items-center gap-2 text-xs text-emerald-900">
                              <span>Qtd. recebida agora:</span>
                              <input
                                type="number"
                                min="1"
                                value={confirmQtyInput}
                                onChange={(e) => setConfirmQtyInput(e.target.value)}
                                className="w-20 rounded-md border border-emerald-400 bg-white px-2 py-1 font-mono text-sm font-bold text-neutral-950 outline-none focus:border-emerald-600"
                              />
                              <span className="font-mono text-[11px] text-emerald-800">
                                (faltam {remaining} un.)
                              </span>
                            </label>

                            {(parseInt(confirmQtyInput, 10) || 0) < remaining && (
                              <label className="flex cursor-pointer items-center gap-1.5 text-xs text-emerald-900">
                                <input
                                  type="checkbox"
                                  checked={closePartial}
                                  onChange={(e) => setClosePartial(e.target.checked)}
                                  className="h-3.5 w-3.5 accent-emerald-700"
                                />
                                <span>Encerrar pedido mesmo faltando saldo</span>
                              </label>
                            )}
                          </div>
                          <p className="text-[11px] text-emerald-800">
                            Ao confirmar, o saldo físico do produto é somado automaticamente e a
                            entrada fica registrada no Histórico de Movimentações.
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmingId(null)}
                            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-stone-50"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleConfirmReceipt(del)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            Lançar no Estoque
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Modal Agendar / Editar Recebimento */}
      <IncomingDeliveryModal
        key={editingDelivery?.id ?? preselectedProductId ?? (modalOpen ? 'new' : 'closed')}
        open={modalOpen}
        editing={editingDelivery}
        preselectedProductId={preselectedProductId}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
