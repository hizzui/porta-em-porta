import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AdminQuoteLineItem } from '../../types/admin';
import { formatBRL } from '../../utils/format';

interface ManualQuoteModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (quoteId: string) => void;
}

export function ManualQuoteModal({ open, onClose, onCreated }: ManualQuoteModalProps) {
  const { products, settings, captureQuote } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerNeighborhood, setCustomerNeighborhood] = useState('');
  const [attendantPhone, setAttendantPhone] = useState(settings.attendants[0].formattedPhone);
  const [technicalNotes, setTechnicalNotes] = useState('');
  const [discount, setDiscount] = useState('0');
  const [deliveryFee, setDeliveryFee] = useState('0');

  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id ?? '');
  const [itemQty, setItemQty] = useState('1');
  const [itemMeasure, setItemMeasure] = useState('80 × 210 cm');
  const [itemSide, setItemSide] = useState('Direita');
  const [items, setItems] = useState<AdminQuoteLineItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleAddItem = () => {
    const prod = products.find((p) => p.id === selectedProductId);
    if (!prod) return;
    const qty = Math.max(1, parseInt(itemQty, 10) || 1);
    setItems((prev) => [
      ...prev,
      {
        productId: prod.id,
        sku: prod.sku,
        name: prod.name,
        quantity: qty,
        unitPrice: prod.promotionalPrice ?? prod.basePrice,
        priceOnRequest: prod.priceOnRequest,
        measure: itemMeasure,
        openingSide: itemSide,
        specsSummary: prod.materialLabel ?? 'Especificação padrão',
      },
    ]);
    setErrorMsg(null);
  };

  const subtotal = items.reduce(
    (acc, item) => acc + (item.priceOnRequest ? 0 : item.unitPrice * item.quantity),
    0
  );
  const finalTotal = Math.max(
    0,
    subtotal - (Number(discount) || 0) + (Number(deliveryFee) || 0)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setErrorMsg('Informe o nome do cliente.');
      return;
    }
    if (items.length === 0) {
      setErrorMsg('Adicione pelo menos um item ao orçamento.');
      return;
    }

    const created = captureQuote({
      source: 'BALCAO',
      customerName,
      customerPhone,
      customerNeighborhood,
      attendantPhone,
      items,
      technicalNotes,
      discount: Math.max(0, Number(discount) || 0),
      deliveryFee: Math.max(0, Number(deliveryFee) || 0),
      status: 'NOVO',
    });

    setCustomerName('');
    setCustomerPhone('');
    setCustomerNeighborhood('');
    setTechnicalNotes('');
    setDiscount('0');
    setDeliveryFee('0');
    setItems([]);
    setErrorMsg(null);
    onCreated?.(created.id);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gerar Orçamento Avulso (Balcão)"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-xs sm:p-6"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-[#FAFAFA] shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-800 bg-[#111111] px-6 py-4 text-white">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
              Atendimento Balcão / WhatsApp Direto
            </p>
            <h2 className="font-display text-base font-semibold">
              Gerar Orçamento Avulso
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="rounded-lg p-1.5 text-neutral-300 hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form id="manual-quote-form" onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto p-6">
          {errorMsg && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
              {errorMsg}
            </div>
          )}

          {/* Dados do Cliente */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-stone-200 bg-white p-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Nome do Cliente *
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ex: Marcelo Augusto"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Telefone / WhatsApp
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="(92) 99999-9999"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Bairro / Endereço da Obra
              </label>
              <input
                type="text"
                value={customerNeighborhood}
                onChange={(e) => setCustomerNeighborhood(e.target.value)}
                placeholder="Ex: Ponta Negra — Manaus"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Consultor / WhatsApp da Loja
              </label>
              <select
                value={attendantPhone}
                onChange={(e) => setAttendantPhone(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-amber-600"
              >
                {settings.attendants.map((a) => (
                  <option key={a.id} value={a.formattedPhone}>
                    {a.label} — {a.formattedPhone}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Adicionar Itens */}
          <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
              Incluir Itens do Catálogo
            </h3>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs outline-none focus:border-amber-600"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      [{p.sku}] {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <input
                  type="text"
                  value={itemMeasure}
                  onChange={(e) => setItemMeasure(e.target.value)}
                  placeholder="80x210cm"
                  className="w-full rounded-lg border border-stone-300 px-2.5 py-2 text-xs outline-none focus:border-amber-600"
                />
              </div>
              <div className="sm:col-span-2">
                <select
                  value={itemSide}
                  onChange={(e) => setItemSide(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-amber-600"
                >
                  <option>Direita</option>
                  <option>Esquerda</option>
                  <option>Ambidestro</option>
                </select>
              </div>
              <div className="sm:col-span-1">
                <input
                  type="number"
                  min="1"
                  value={itemQty}
                  onChange={(e) => setItemQty(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 px-2 py-2 text-center font-mono text-xs outline-none focus:border-amber-600"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="flex w-full items-center justify-center gap-1 rounded-lg bg-neutral-950 px-3 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
                >
                  <Plus className="h-3.5 w-3.5 text-amber-400" /> Incluir
                </button>
              </div>
            </div>

            {items.length > 0 && (
              <div className="divide-y divide-stone-100 rounded-lg border border-stone-200 bg-[#FAFAFA] px-3">
                {items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-neutral-950">
                        {item.quantity}× {item.name}
                      </p>
                      <p className="text-neutral-500">
                        {item.measure} · {item.openingSide}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono font-semibold tabular-nums">
                        {item.priceOnRequest
                          ? 'Sob consulta'
                          : formatBRL(item.unitPrice * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-neutral-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Valores e Observações */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-stone-200 bg-white p-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Desconto (R$)
              </label>
              <input
                type="number"
                min="0"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 font-mono text-sm outline-none focus:border-amber-600"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Taxa Entrega / Instalação (R$)
              </label>
              <input
                type="number"
                min="0"
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 font-mono text-sm outline-none focus:border-amber-600"
              />
            </div>
            <div className="flex flex-col justify-end rounded-lg bg-[#FAFAFA] px-3 py-2 border border-stone-200">
              <span className="text-[11px] text-neutral-500">Total Estimado</span>
              <span className="font-mono text-lg font-bold tabular-nums text-neutral-950">
                {formatBRL(finalTotal)}
              </span>
            </div>
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Observações Técnicas (Ex: parede drywall, incluir instalação)
              </label>
              <textarea
                rows={2}
                value={technicalNotes}
                onChange={(e) => setTechnicalNotes(e.target.value)}
                placeholder="Detalhes da obra, prazo combinado ou instruções de medição..."
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
              />
            </div>
          </div>
        </form>

        <div className="flex items-center justify-end gap-3 border-t border-stone-200 bg-white px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stone-300 px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-stone-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="manual-quote-form"
            className="rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-neutral-950 hover:bg-amber-400"
          >
            Salvar Orçamento no CRM
          </button>
        </div>
      </div>
    </div>
  );
}
