import { Printer, X } from 'lucide-react';
import { AdminQuote, QUOTE_STATUS_META, StoreSettings } from '../../types/admin';
import { formatBRL } from '../../utils/format';

interface QuotePrintModalProps {
  quote: AdminQuote | null;
  settings: StoreSettings;
  onClose: () => void;
}

export function QuotePrintModal({ quote, settings, onClose }: QuotePrintModalProps) {
  if (!quote) return null;

  const subtotal = quote.items.reduce(
    (acc, item) => acc + (item.priceOnRequest ? 0 : item.unitPrice * item.quantity),
    0
  );
  const grandTotal = Math.max(0, subtotal - quote.discount + quote.deliveryFee);

  const formattedDate = new Date(quote.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const handlePrint = () => {
    const previousTitle = document.title;
    const cleanCustomer = quote.customerName
      .trim()
      .replace(/[^a-zA-Z0-9À-ÿ\s-]/g, '')
      .replace(/\s+/g, '-');
    document.title = `${quote.code}-PORTA-EM-PORTA${cleanCustomer ? `-${cleanCustomer}` : ''}`;
    window.print();
    setTimeout(() => {
      document.title = previousTitle;
    }, 500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Orçamento imprimível ${quote.code}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-xs sm:p-6"
    >
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Toolbar (hidden on print) */}
        <div className="no-print flex items-center justify-between border-b border-neutral-800 bg-[#111111] px-5 py-3.5 text-white">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
              Visualização de Impressão / Salvar PDF
            </p>
            <p className="text-sm font-semibold">
              Orçamento {quote.code} · {quote.customerName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-neutral-950 hover:bg-amber-400"
            >
              <Printer className="h-4 w-4" />
              Imprimir / Salvar PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar visualização"
              className="rounded-lg p-1.5 text-neutral-300 hover:bg-neutral-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Sheet */}
        <div className="flex-1 overflow-y-auto bg-stone-100 p-4 sm:p-8">
          <div
            id="printable-quote-sheet"
            style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
            className="mx-auto max-w-3xl rounded-xl border border-stone-200 bg-white p-6 text-neutral-900 shadow-sm sm:p-10"
          >
            {/* Header da Folha */}
            <div
              style={{ borderBottom: '2px solid #0a0a0a' }}
              className="flex flex-wrap items-start justify-between gap-4 pb-6"
            >
              <div>
                <div className="inline-flex items-center gap-1.5 font-display text-2xl font-bold tracking-wider text-neutral-950">
                  <span>PORTA</span>
                  <span style={{ color: '#d97706' }} className="text-amber-600">
                    EM
                  </span>
                  <span>PORTA</span>
                </div>
                <p style={{ color: '#b45309' }} className="mt-1 text-xs font-semibold text-amber-700">
                  Qualidade, Design e Confiança!
                </p>
                <div className="mt-2.5 space-y-0.5 text-xs text-neutral-600">
                  <p>CNPJ: {settings.cnpj}</p>
                  <p>{settings.physicalAddress}</p>
                  <p>
                    WhatsApp: {settings.attendants[0].formattedPhone} /{' '}
                    {settings.attendants[1].formattedPhone}
                  </p>
                  <p>
                    E-mail: {settings.email} · Instagram: {settings.instagramHandle}
                  </p>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Proposta Comercial / Orçamento
                </p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-neutral-950">
                  {quote.code}
                </p>
                <p className="mt-1 text-xs text-neutral-600">Emissão: {formattedDate}</p>
                <p className="mt-0.5 text-xs font-medium text-neutral-700">
                  Status: {QUOTE_STATUS_META[quote.status].label}
                </p>
              </div>
            </div>

            {/* Dados do Cliente */}
            <div
              style={{ backgroundColor: '#FAFAFA', border: '1px solid #e7e5e4' }}
              className="mt-6 grid grid-cols-3 gap-4 rounded-lg p-4 text-xs"
            >
              <div>
                <p className="font-semibold uppercase tracking-wider text-neutral-500">Cliente</p>
                <p className="mt-1 text-sm font-semibold text-neutral-950">{quote.customerName}</p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wider text-neutral-500">
                  Telefone / WhatsApp
                </p>
                <p className="mt-1 font-mono text-sm text-neutral-900">{quote.customerPhone}</p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wider text-neutral-500">
                  Bairro / Entrega
                </p>
                <p className="mt-1 text-sm text-neutral-900">{quote.customerNeighborhood}</p>
              </div>
            </div>

            {/* Tabela de Itens */}
            <div className="mt-6 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr
                    style={{ borderBottom: '1px solid #d4d4d4' }}
                    className="text-[11px] font-semibold uppercase tracking-wider text-neutral-600"
                  >
                    <th className="py-2.5 pr-3">Item / Especificações</th>
                    <th className="py-2.5 px-2">Medida / Lado</th>
                    <th className="py-2.5 px-2 text-right">Qtd</th>
                    <th className="py-2.5 px-2 text-right">Unit.</th>
                    <th className="py-2.5 pl-2 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {quote.items.map((item, idx) => (
                    <tr
                      key={`${item.sku}-${idx}`}
                      style={{ borderBottom: '1px solid #e7e5e4' }}
                    >
                      <td className="py-3 pr-3 align-top">
                        <p className="font-semibold text-neutral-950">{item.name}</p>
                        <p className="font-mono text-[10px] text-neutral-500">SKU: {item.sku}</p>
                        {item.specsSummary && (
                          <p className="mt-0.5 text-[11px] text-neutral-600">{item.specsSummary}</p>
                        )}
                      </td>
                      <td className="py-3 px-2 align-top text-neutral-700">
                        <p>{item.measure || 'Padrão'}</p>
                        {item.openingSide && (
                          <p className="text-[11px] text-neutral-500">{item.openingSide}</p>
                        )}
                      </td>
                      <td className="py-3 px-2 text-right align-top font-mono tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="py-3 px-2 text-right align-top font-mono tabular-nums">
                        {item.priceOnRequest ? 'Consultar' : formatBRL(item.unitPrice)}
                      </td>
                      <td className="py-3 pl-2 text-right align-top font-mono font-semibold tabular-nums text-neutral-950">
                        {item.priceOnRequest
                          ? 'Sob consulta'
                          : formatBRL(item.unitPrice * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Observações + Totais */}
            <div
              style={{ borderTop: '1px solid #e7e5e4' }}
              className="mt-6 grid grid-cols-12 gap-6 pt-5"
            >
              <div className="col-span-7 space-y-3 text-xs">
                {quote.technicalNotes && (
                  <div
                    style={{ backgroundColor: '#FAFAFA', border: '1px solid #e7e5e4' }}
                    className="rounded-lg p-3"
                  >
                    <p className="font-semibold text-neutral-900">Observações Técnicas da Obra:</p>
                    <p className="mt-1 leading-relaxed text-neutral-700">{quote.technicalNotes}</p>
                  </div>
                )}
                <div>
                  <p className="font-semibold text-neutral-900">Condições de Pagamento:</p>
                  <p className="mt-0.5 leading-relaxed text-neutral-600">{settings.paymentTerms}</p>
                </div>
                <div>
                  <p className="font-semibold text-neutral-900">Garantia e Entrega:</p>
                  <p className="mt-0.5 leading-relaxed text-neutral-600">
                    {settings.warrantyTerms}
                  </p>
                </div>
              </div>

              <div className="col-span-5">
                <div
                  style={{ backgroundColor: '#FAFAFA', border: '1px solid #e7e5e4' }}
                  className="space-y-2 rounded-lg p-4 text-xs"
                >
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Subtotal dos Itens</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {formatBRL(subtotal)}
                    </span>
                  </div>
                  {quote.deliveryFee > 0 && (
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Entrega / Instalação</span>
                      <span className="font-mono font-semibold tabular-nums">
                        + {formatBRL(quote.deliveryFee)}
                      </span>
                    </div>
                  )}
                  {quote.discount > 0 && (
                    <div style={{ color: '#047857' }} className="flex justify-between">
                      <span>Desconto Comercial</span>
                      <span className="font-mono font-semibold tabular-nums">
                        - {formatBRL(quote.discount)}
                      </span>
                    </div>
                  )}
                  <div
                    style={{ borderTop: '1px solid #d6d3d1' }}
                    className="flex justify-between pt-2.5 text-sm font-bold text-neutral-950"
                  >
                    <span>Total Final</span>
                    <span className="font-mono tabular-nums">{formatBRL(grandTotal)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Assinaturas */}
            <div className="mt-10 grid grid-cols-2 gap-8 pt-6 text-center text-xs text-neutral-600">
              <div>
                <div style={{ borderBottom: '1px solid #a3a3a3' }} className="pb-6" />
                <p className="mt-2 font-semibold text-neutral-900">PORTA EM PORTA</p>
                <p>Consultor Responsável · {quote.attendantPhone}</p>
              </div>
              <div>
                <div style={{ borderBottom: '1px solid #a3a3a3' }} className="pb-6" />
                <p className="mt-2 font-semibold text-neutral-900">{quote.customerName}</p>
                <p>De acordo com medidas, especificações e valores</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
