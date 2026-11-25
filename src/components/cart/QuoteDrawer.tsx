import { useState } from 'react';
import {
  ClipboardList,
  Info,
  MessageCircle,
  Minus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useQuote } from '../../context/QuoteContext';
import { useRouter } from '../../context/RouterContext';
import { useStore } from '../../context/StoreContext';
import { OPENING_DIRECTION_LABELS } from '../../data/products';
import { formatBRL } from '../../utils/format';
import { buildQuoteListWhatsappUrl } from '../../utils/whatsapp';

export function QuoteDrawer() {
  const {
    items,
    isOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearQuoteList,
    getTotalEstimated,
    hasPriceOnRequestItem,
  } = useQuote();

  const { navigate } = useRouter();
  const { settings, captureQuote } = useStore();
  const [customerName, setCustomerName] = useState('');
  const [customerNeighborhood, setCustomerNeighborhood] = useState('');

  if (!isOpen) return null;

  const totalEstimated = getTotalEstimated();
  const hasCustomQuote = hasPriceOnRequestItem();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Lista de Orçamento WhatsApp"
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-[#FAFAFA] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 bg-[#111111] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="h-5 w-5 text-amber-500" />
            <div>
              <h2 className="font-display text-base font-semibold">Lista de Orçamento</h2>
              <p className="text-[11px] text-neutral-400">
                Envio direto para WhatsApp · PORTA EM PORTA
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Fechar Lista de Orçamento"
            className="rounded-lg p-1.5 text-neutral-300 hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Aviso Explícito: Sem pagamento online */}
        <div className="border-b border-amber-200 bg-amber-50 px-5 py-3 text-xs leading-relaxed text-amber-950">
          <div className="flex items-start gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>
              <strong>Nenhum pagamento é feito aqui.</strong> Ao clicar abaixo, sua lista técnica
              vai direto para o nosso WhatsApp para fechamento, prazo de entrega ou agendamento de
              instalação.
            </p>
          </div>
        </div>

        {/* Corpo da Lista */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="rounded-xl border border-stone-200 bg-white px-5 py-12 text-center">
              <p className="font-display text-sm font-semibold text-neutral-950">
                Sua lista de orçamento está vazia
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                Configure uma porta montada, escolha fechaduras digitais, puxadores ou peças
                avulsas no catálogo para enviar ao nosso WhatsApp.
              </p>
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  navigate('/catalogo');
                }}
                className="mt-5 rounded-lg bg-neutral-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800"
              >
                Explorar Catálogo
              </button>
            </div>
          ) : (
            <>
              {items.map((item) => (
                <div
                  key={item.quoteItemId}
                  className="rounded-xl border border-stone-200 bg-white p-4"
                >
                  <div className="flex justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                        {item.kitConfiguration
                          ? 'Kit Configurado'
                          : item.product.saleMode === 'SERVICE'
                          ? 'Serviço Técnico'
                          : 'Peça / Ferragem'}{' '}
                        · <span className="font-mono text-neutral-500">{item.product.sku}</span>
                      </p>
                      <h3 className="mt-1 text-sm font-semibold text-neutral-950">
                        {item.product.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.quoteItemId)}
                      aria-label={`Remover ${item.product.name}`}
                      className="h-fit p-1 text-neutral-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {item.kitConfiguration && (
                    <ul className="mt-2.5 space-y-1 border-t border-stone-100 pt-2.5 text-xs text-neutral-600">
                      <li>
                        • Medida: {item.kitConfiguration.dimension.label} (
                        {item.kitConfiguration.finish.label})
                      </li>
                      <li>
                        • Abertura:{' '}
                        {OPENING_DIRECTION_LABELS[item.kitConfiguration.openingDirection]}
                      </li>
                      <li>• Batente: {item.kitConfiguration.frameOption.label}</li>
                      <li>• Guarnição: {item.kitConfiguration.trimOption.label}</li>
                      <li>• Ferragem: {item.kitConfiguration.hardwareOption.label}</li>
                      {item.kitConfiguration.includeLockInstallation && (
                        <li className="font-semibold text-amber-800">
                          • + Instalação de Fechadura inclusa
                        </li>
                      )}
                    </ul>
                  )}

                  {item.selectedVariant && (
                    <p className="mt-1.5 text-xs text-neutral-600">
                      {item.selectedVariant.attributeName}: {item.selectedVariant.label}
                    </p>
                  )}

                  <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.quoteItemId, -1)}
                        aria-label="Diminuir quantidade"
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-stone-300 text-neutral-800 hover:bg-stone-50"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.quoteItemId, 1)}
                        aria-label="Aumentar quantidade"
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-stone-300 text-neutral-800 hover:bg-stone-50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-bold tabular-nums text-neutral-950">
                      {item.product.priceOnRequest
                        ? 'Sob consulta'
                        : formatBRL(item.estimatedUnitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              ))}

              {/* Dados opcionais do cliente para agilizar frete e instalação */}
              <div className="rounded-xl border border-stone-200 bg-white p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
                  Dados Opcionais (Agilize seu Orçamento)
                </p>
                <div>
                  <label className="mb-1 block text-xs font-medium text-neutral-600">
                    Seu Nome
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ex: João Silva"
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-neutral-600">
                    Bairro / Cidade (para frete ou instalação)
                  </label>
                  <input
                    type="text"
                    value={customerNeighborhood}
                    onChange={(e) => setCustomerNeighborhood(e.target.value)}
                    placeholder="Ex: Adrianópolis — Manaus"
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer: Seleção dos 2 Atendentes WhatsApp */}
        {items.length > 0 && (
          <div className="border-t border-stone-200 bg-white p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Total Estimado
              </span>
              <span className="font-display text-xl font-bold tabular-nums text-neutral-950">
                {totalEstimated > 0
                  ? `${formatBRL(totalEstimated)}${hasCustomQuote ? ' +' : ''}`
                  : 'Sob consulta'}
              </span>
            </div>
            {hasCustomQuote && (
              <p className="mt-0.5 text-[11px] text-amber-800">
                Inclui item sob medida com cotação personalizada no WhatsApp.
              </p>
            )}

            <p className="mt-3 text-xs font-semibold text-neutral-700">
              Escolha o atendente para enviar sua lista:
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2">
              {settings.attendants.map((att) => (
                <a
                  key={att.id}
                  href={buildQuoteListWhatsappUrl(att, items, {
                    name: customerName,
                    neighborhood: customerNeighborhood,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    captureQuote({
                      source: 'SITE',
                      customerName: customerName || 'Cliente Lista de Orçamento',
                      customerPhone: '',
                      customerNeighborhood,
                      attendantPhone: att.formattedPhone,
                      items: items.map((it) => ({
                        productId: it.product.id,
                        sku: it.product.sku,
                        name: it.product.name,
                        quantity: it.quantity,
                        unitPrice: it.product.priceOnRequest ? 0 : it.estimatedUnitPrice,
                        priceOnRequest: it.product.priceOnRequest,
                        measure: it.kitConfiguration
                          ? it.kitConfiguration.dimension.label
                          : 'Padrão',
                        openingSide: it.kitConfiguration
                          ? OPENING_DIRECTION_LABELS[it.kitConfiguration.openingDirection]
                          : 'N/A',
                        specsSummary: it.kitConfiguration
                          ? `${it.kitConfiguration.finish.label} · ${it.kitConfiguration.frameOption.label} · ${it.kitConfiguration.trimOption.label} · ${it.kitConfiguration.hardwareOption.label}${
                              it.kitConfiguration.includeLockInstallation
                                ? ' · + Instalação de Fechadura'
                                : ''
                            }`
                          : it.selectedVariant
                          ? `${it.selectedVariant.attributeName}: ${it.selectedVariant.label}`
                          : '',
                      })),
                    });
                  }}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>Enviar Lista p/ {att.formattedPhone}</span>
                </a>
              ))}
            </div>

            <button
              type="button"
              onClick={clearQuoteList}
              className="mt-2.5 w-full text-center text-xs font-medium text-neutral-500 hover:text-red-600"
            >
              Limpar lista
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
