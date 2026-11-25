import { useState } from 'react';
import { Calendar, PackageCheck, Save, Truck, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { IncomingDelivery, IncomingDeliveryStatus } from '../../types/admin';
import { TooltipHelp } from './TooltipHelp';

interface IncomingDeliveryModalProps {
  open: boolean;
  editing?: IncomingDelivery | null;
  preselectedProductId?: string;
  onClose: () => void;
}

function getDefaultDate(daysAhead = 3): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function IncomingDeliveryModal({
  open,
  editing,
  preselectedProductId,
  onClose,
}: IncomingDeliveryModalProps) {
  const { products, saveIncomingDelivery } = useStore();

  const initialProductId =
    editing?.productId ?? preselectedProductId ?? products[0]?.id ?? '';

  const [productId, setProductId] = useState(initialProductId);
  const [expectedQuantity, setExpectedQuantity] = useState(
    String(editing?.expectedQuantity ?? 10)
  );
  const [expectedDate, setExpectedDate] = useState(
    editing?.expectedDate ?? getDefaultDate(3)
  );
  const [supplierName, setSupplierName] = useState(editing?.supplierName ?? '');
  const [invoiceOrOrderRef, setInvoiceOrOrderRef] = useState(
    editing?.invoiceOrOrderRef ?? ''
  );
  const [status, setStatus] = useState<IncomingDeliveryStatus>(
    editing?.status ?? 'AGENDADO'
  );
  const [notes, setNotes] = useState(editing?.notes ?? '');

  if (!open) return null;

  const selectedProduct = products.find((p) => p.id === productId) ?? products[0];
  const parsedQty = Math.max(1, parseInt(expectedQuantity, 10) || 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    saveIncomingDelivery({
      id: editing?.id,
      code: editing?.code,
      createdAt: editing?.createdAt,
      receivedQuantity: editing?.receivedQuantity ?? 0,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      productSku: selectedProduct.sku,
      supplierName: supplierName.trim() || 'Fornecedor Padrão',
      invoiceOrOrderRef: invoiceOrOrderRef.trim(),
      expectedQuantity: parsedQty,
      expectedDate,
      status,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editing ? 'Editar Previsão de Recebimento' : 'Agendar Recebimento de Material'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 bg-[#111111] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <Truck className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="font-display text-base font-semibold">
                {editing
                  ? `Editar Recebimento ${editing.code}`
                  : 'Agendar Recebimento de Material'}
              </h2>
              <p className="text-[11px] text-neutral-400">
                Informe o que vai chegar, quando chega e a quantidade prevista
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal de recebimento"
            className="rounded-lg p-1.5 text-neutral-300 hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {/* Produto */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-800">
              Material / Produto a Receber *
            </label>
            <select
              required
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-600"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku}) — Atual: {p.stockQuantity} un.
                </option>
              ))}
            </select>
          </div>

          {/* Quantidade + Data Prevista */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center text-xs font-semibold text-neutral-800">
                <span>Quantidade Prevista (un.) *</span>
                <TooltipHelp text="Essa quantidade aparece na coluna 'A Receber' e soma no seu Estoque Projetado antes mesmo da entrega chegar." />
              </label>
              <input
                type="number"
                min="1"
                required
                value={expectedQuantity}
                onChange={(e) => setExpectedQuantity(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2.5 font-mono text-sm font-semibold outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-neutral-800">
                <Calendar className="h-3.5 w-3.5 text-amber-600" />
                <span>Data Prevista de Chegada *</span>
              </label>
              <input
                type="date"
                required
                value={expectedDate}
                onChange={(e) => setExpectedDate(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2.5 font-mono text-sm outline-none focus:border-amber-600"
              />
            </div>
          </div>

          {/* Preview de Impacto no Estoque */}
          {selectedProduct && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs">
              <div className="flex items-center gap-2 text-amber-950">
                <PackageCheck className="h-4 w-4 text-amber-700 shrink-0" />
                <span>
                  Saldo atual: <strong className="font-mono">{selectedProduct.stockQuantity} un.</strong>
                </span>
              </div>
              <div className="font-mono font-bold text-amber-950 tabular-nums">
                Após entrega: {selectedProduct.stockQuantity + parsedQty} un.
              </div>
            </div>
          )}

          {/* Fornecedor + NF/Pedido */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-800">
                Fornecedor / Fábrica *
              </label>
              <input
                type="text"
                required
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
                placeholder="Ex: Fábrica Madeiras Sul"
                className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-800">
                Nº Pedido ou Nota Fiscal
              </label>
              <input
                type="text"
                value={invoiceOrOrderRef}
                onChange={(e) => setInvoiceOrOrderRef(e.target.value)}
                placeholder="Ex: NF-4620 ou PED-901"
                className="w-full rounded-lg border border-stone-300 px-3 py-2.5 font-mono text-sm outline-none focus:border-amber-600"
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-800">
              Situação da Entrega
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { value: 'AGENDADO', label: 'Pedido Agendado (Aguardando envio)' },
                  { value: 'EM_TRANSITO', label: 'Em Trânsito (Já despachado)' },
                ] as { value: IncomingDeliveryStatus; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStatus(opt.value)}
                  className={`rounded-lg border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                    status === opt.value
                      ? 'border-neutral-950 bg-neutral-950 text-amber-400'
                      : 'border-stone-200 bg-[#FAFAFA] text-neutral-700 hover:border-amber-600'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Observações */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-800">
              Observações de Conferência (opcional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: Conferir medidas 80cm e 90cm, separar 2 unidades para reserva do cliente..."
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>

          {/* Ações */}
          <div className="flex items-center justify-end gap-2.5 border-t border-stone-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-300 px-4 py-2.5 text-xs font-semibold text-neutral-700 hover:bg-stone-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-neutral-950 transition-colors hover:bg-amber-400"
            >
              <Save className="h-4 w-4" />
              <span>{editing ? 'Salvar Alterações' : 'Agendar Recebimento'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
