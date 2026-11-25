import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  ClipboardList,
  DoorOpen,
  FilePlus2,
  Plus,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AdminSectionId } from '../../types/admin';
import { formatBRL } from '../../utils/format';

interface AdminDashboardSectionProps {
  onOpenNewProduct: () => void;
  onOpenNewManualQuote: () => void;
  onGoToSection: (section: AdminSectionId) => void;
}

export function AdminDashboardSection({
  onOpenNewProduct,
  onOpenNewManualQuote,
  onGoToSection,
}: AdminDashboardSectionProps) {
  const { products, quotes, incomingDeliveries } = useStore();

  const activeCount = products.filter((p) => p.isActive).length;
  const lowStockProducts = products.filter((p) => p.stockQuantity <= p.minStockAlert);
  const zeroStockCount = products.filter((p) => p.stockQuantity === 0).length;
  const pendingDeliveries = incomingDeliveries
    .filter((d) => d.status === 'AGENDADO' || d.status === 'EM_TRANSITO')
    .sort((a, b) => a.expectedDate.localeCompare(b.expectedDate));
  const totalIncomingUnits = pendingDeliveries.reduce(
    (acc, d) => acc + Math.max(0, d.expectedQuantity - d.receivedQuantity),
    0
  );

  const now = new Date();
  const quotesToday = quotes.filter((q) => {
    const d = new Date(q.createdAt);
    return (
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear()
    );
  }).length;

  const quotesMonth = quotes.filter((q) => {
    const d = new Date(q.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  const topQuotedProducts = [...products]
    .sort((a, b) => b.quoteCount - a.quoteCount)
    .slice(0, 4);

  const categoryDemand = [
    {
      label: 'Portas Pivotantes',
      count: products
        .filter((p) => p.filterTags.includes('PORTA_PIVOTANTE'))
        .reduce((acc, p) => acc + p.quoteCount, 0),
    },
    {
      label: 'Fechaduras Digitais',
      count: products
        .filter((p) => p.category === 'FECHADURA_DIGITAL' || p.category === 'SERVICO_INSTALACAO')
        .reduce((acc, p) => acc + p.quoteCount, 0),
    },
    {
      label: 'Kits Montados',
      count: products
        .filter((p) => p.category === 'KIT_PORTA_MADEIRA')
        .reduce((acc, p) => acc + p.quoteCount, 0),
    },
    {
      label: 'Portas de Correr',
      count: products
        .filter((p) => p.filterTags.includes('PORTA_CORRER'))
        .reduce((acc, p) => acc + p.quoteCount, 0),
    },
    {
      label: 'Peças Avulsas',
      count: products
        .filter((p) => p.filterTags.includes('PECA_AVULSA') && p.category !== 'FECHADURA_DIGITAL')
        .reduce((acc, p) => acc + p.quoteCount, 0),
    },
  ].sort((a, b) => b.count - a.count);

  const maxCategoryCount = Math.max(1, ...categoryDemand.map((c) => c.count));

  return (
    <div className="space-y-6">
      {/* Header da Seção */}
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-neutral-950">
          Visão Geral da Operação
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Resumo executivo do catálogo, alertas de estoque e orçamentos recebidos pelo WhatsApp.
        </p>
      </div>

      {/* 4 Cards de Métricas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Produtos Ativos
            </span>
            <DoorOpen className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-neutral-950">
            {activeCount}
          </p>
          <p className="mt-1 text-xs text-neutral-500 tabular-nums">
            de {products.length} cadastrados na loja
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Orçamentos Recebidos
            </span>
            <ClipboardList className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold tabular-nums text-neutral-950">
              {quotesToday}
            </span>
            <span className="text-xs font-medium text-emerald-700">hoje</span>
            <span className="text-neutral-300">/</span>
            <span className="font-mono text-xl font-bold tabular-nums text-neutral-700">
              {quotesMonth}
            </span>
            <span className="text-xs text-neutral-500">no mês</span>
          </div>
          <p className="mt-1 text-xs text-neutral-500 tabular-nums">
            {quotes.filter((q) => q.status === 'NOVO').length} aguardando primeiro retorno
          </p>
        </div>

        <div
          className={`rounded-xl border p-5 ${
            lowStockProducts.length > 0
              ? 'border-amber-300 bg-amber-50/70'
              : 'border-stone-200 bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
              Itens c/ Estoque Baixo
            </span>
            <AlertTriangle
              className={`h-4 w-4 ${
                zeroStockCount > 0 ? 'text-red-600' : 'text-amber-600'
              }`}
            />
          </div>
          <p
            className={`mt-3 font-mono text-3xl font-bold tabular-nums ${
              zeroStockCount > 0 ? 'text-red-700' : 'text-amber-800'
            }`}
          >
            {lowStockProducts.length}
          </p>
          <p className="mt-1 text-xs font-medium text-neutral-700 tabular-nums">
            {zeroStockCount > 0
              ? `${zeroStockCount} zerado(s) · +${totalIncomingUnits} un. a receber`
              : `+${totalIncomingUnits} un. a receber de fornecedores`}
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Mais Orçado
            </span>
            <TrendingUp className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-3 line-clamp-1 font-display text-sm font-bold text-neutral-950">
            {topQuotedProducts[0]?.name ?? 'Nenhum item'}
          </p>
          <p className="mt-1 font-mono text-xs font-semibold tabular-nums text-amber-700">
            {topQuotedProducts[0]?.quoteCount ?? 0} solicitações no WhatsApp
          </p>
        </div>
      </div>

      {/* Atalhos Rápidos */}
      <div data-tour="quick-actions" className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <button
          type="button"
          onClick={onOpenNewProduct}
          className="flex min-h-14 items-center justify-between rounded-xl bg-[#111111] px-5 py-4 text-left text-white transition-colors hover:bg-neutral-800"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-neutral-950">
              <Plus className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-sm font-semibold">+ Cadastrar Nova Porta/Peça</p>
              <p className="text-xs text-neutral-400">Publicar direto na vitrine</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-amber-400" />
        </button>

        <button
          type="button"
          onClick={onOpenNewManualQuote}
          className="flex min-h-14 items-center justify-between rounded-xl bg-emerald-600 px-5 py-4 text-left text-white transition-colors hover:bg-emerald-500"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-black/20 text-white">
              <FilePlus2 className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-sm font-semibold">Gerar Orçamento Avulso (Balcão)</p>
              <p className="text-xs text-emerald-100">Criar PDF ou enviar p/ WhatsApp</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-white" />
        </button>

        <button
          type="button"
          onClick={() => onGoToSection('quotes')}
          className="flex min-h-14 items-center justify-between rounded-xl border border-stone-300 bg-white px-5 py-4 text-left text-neutral-950 transition-colors hover:border-amber-600"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700">
              <ClipboardList className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-sm font-semibold">Ver Últimos Pedidos</p>
              <p className="text-xs text-neutral-500 tabular-nums">
                {quotes.length} orçamentos no CRM
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-neutral-400" />
        </button>
      </div>

      {/* Gráfico de Categorias Mais Procuradas + Ranking de Produtos Mais Orçados */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-stone-200 bg-white p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-950">
                Categorias Mais Procuradas pelos Clientes
              </h2>
              <p className="text-xs text-neutral-500">
                Volume acumulado de orçamentos por linha de produto
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {categoryDemand.map((cat) => {
              const pct = Math.round((cat.count / maxCategoryCount) * 100);
              return (
                <div key={cat.label}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-neutral-800">{cat.label}</span>
                    <span className="font-mono font-semibold tabular-nums text-neutral-600">
                      {cat.count} orçamentos
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all duration-300"
                      style={{ width: `${Math.max(8, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-950">
                Produtos Mais Orçados
              </h2>
              <p className="text-xs text-neutral-500">Top 4 itens com maior procura</p>
            </div>
            <button
              type="button"
              onClick={() => onGoToSection('catalog')}
              className="text-xs font-semibold text-amber-700 hover:underline"
            >
              Ver catálogo →
            </button>
          </div>

          <div className="mt-4 divide-y divide-stone-100">
            {topQuotedProducts.map((prod, idx) => (
              <div key={prod.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-stone-100 font-mono text-xs font-bold text-neutral-700">
                    0{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-neutral-950">{prod.name}</p>
                    <p className="font-mono text-[11px] text-neutral-500">
                      {prod.sku} ·{' '}
                      {prod.priceOnRequest
                        ? 'Sob consulta'
                        : formatBRL(prod.promotionalPrice ?? prod.basePrice)}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-amber-700">
                  {prod.quoteCount}×
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Próximos Recebimentos de Materiais (Fornecedores) */}
      <div className="rounded-xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-700">
              <Truck className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-950">
                Próximos Recebimentos de Materiais
              </h2>
              <p className="text-xs text-neutral-500 tabular-nums">
                {pendingDeliveries.length} entrega(s) prevista(s) · +{totalIncomingUnits} unidades a
                caminho do estoque
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onGoToSection('stock')}
            className="text-xs font-semibold text-amber-700 hover:underline whitespace-nowrap"
          >
            Gerenciar Recebimentos & Estoque →
          </button>
        </div>

        {pendingDeliveries.length === 0 ? (
          <p className="py-6 text-center text-xs text-neutral-500">
            Nenhum recebimento agendado no momento.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            {pendingDeliveries.slice(0, 3).map((del) => {
              const remaining = Math.max(0, del.expectedQuantity - del.receivedQuantity);
              const [y, m, d] = del.expectedDate.split('-').map(Number);
              const dateLabel = new Date(y, (m || 1) - 1, d || 1).toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
              });
              return (
                <button
                  key={del.id}
                  type="button"
                  onClick={() => onGoToSection('stock')}
                  className="flex flex-col justify-between rounded-xl border border-stone-200 bg-[#FAFAFA] p-4 text-left transition-colors hover:border-amber-500"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-sky-800">
                        <CalendarClock className="h-3.5 w-3.5" />
                        Prev. {dateLabel}
                      </span>
                      <span className="font-mono text-xs font-bold tabular-nums text-emerald-700">
                        +{remaining} un.
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-1 text-xs font-semibold text-neutral-950">
                      {del.productName}
                    </p>
                  </div>
                  <p className="mt-2 truncate text-[11px] text-neutral-500">
                    {del.supplierName}
                    {del.invoiceOrOrderRef ? ` · ${del.invoiceOrOrderRef}` : ''}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
