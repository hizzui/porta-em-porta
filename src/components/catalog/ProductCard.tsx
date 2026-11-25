import { useState } from 'react';
import { ChevronDown, ClipboardList, MessageCircle, SlidersHorizontal } from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { useStore } from '../../context/StoreContext';
import { CATEGORY_LABELS } from '../../data/products';
import { AdminProduct } from '../../types/admin';
import { Product } from '../../types/product';
import { formatBRL } from '../../utils/format';
import { buildSingleProductWhatsappUrl } from '../../utils/whatsapp';
import { ResilientImage } from '../ui/ResilientImage';

interface ProductCardProps {
  product: Product | AdminProduct;
  onConfigureClick?: (product: Product) => void;
}

export function ProductCard({ product, onConfigureClick }: ProductCardProps) {
  const { navigate } = useRouter();
  const { settings, captureQuote } = useStore();
  const [selectedAttendantIndex, setSelectedAttendantIndex] = useState<number>(
    settings.primaryAttendantIndex
  );
  const [showAttendantPicker, setShowAttendantPicker] = useState(false);

  const displayPrice = product.promotionalPrice ?? product.basePrice;
  const activeAttendant =
    settings.attendants[selectedAttendantIndex] ?? settings.attendants[0];
  const promoBadge = 'promoBadge' in product ? product.promoBadge : undefined;
  const isOutOfStock = 'stockQuantity' in product && product.stockQuantity <= 0;

  const handleOpenPage = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(`/produto/${product.slug}`);
  };

  const defaultVariant = product.variants?.[0];

  const directWhatsappUrl = buildSingleProductWhatsappUrl(activeAttendant, {
    product,
    quantity: 1,
    estimatedUnitPrice: displayPrice,
    selectedVariant: defaultVariant,
  });

  const logDirectQuote = (attendantPhone: string) => {
    captureQuote({
      source: 'SITE',
      customerName: 'Cliente via Catálogo',
      customerPhone: '',
      customerNeighborhood: '',
      attendantPhone,
      items: [
        {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          quantity: 1,
          unitPrice: product.priceOnRequest ? 0 : displayPrice,
          priceOnRequest: product.priceOnRequest,
          measure: product.availableWidthsCm[0]
            ? `${product.availableWidthsCm[0]} cm`
            : 'Padrão',
          openingSide: product.saleMode === 'KIT' ? 'A definir no WhatsApp' : 'N/A',
          specsSummary: defaultVariant
            ? `${defaultVariant.attributeName}: ${defaultVariant.label}`
            : 'Solicitação direta pelo card do catálogo',
        },
      ],
    });
  };

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-xl border border-stone-200 bg-white transition-transform duration-150 hover:-translate-y-0.5 hover:border-stone-400">
      <div>
        <a
          href={`/produto/${product.slug}`}
          onClick={handleOpenPage}
          className="relative block aspect-4/3 overflow-hidden bg-stone-100"
        >
          <ResilientImage
            src={product.images[0]}
            alt={product.name}
            fallbackTitle={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
          />
          {isOutOfStock && (
            <span className="absolute left-3 top-3 rounded-md border border-amber-500/40 bg-[#111111]/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-400 shadow-sm backdrop-blur-xs">
              Sob Encomenda · Consultar Prazo
            </span>
          )}
        </a>

        <div className="p-4 pb-0">
          <p className="text-xs font-medium text-neutral-500">
            <span className="font-semibold text-amber-700">
              {product.saleMode === 'KIT' ? 'Kit Configurável' : 'Peça / Serviço'}
            </span>
            <span aria-hidden="true"> · </span>
            <span>{CATEGORY_LABELS[product.category]}</span>
            {isOutOfStock ? (
              <>
                <span aria-hidden="true"> · </span>
                <span className="font-semibold text-amber-700">Sob Encomenda</span>
              </>
            ) : (
              promoBadge && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="font-semibold text-emerald-700">{promoBadge}</span>
                </>
              )
            )}
          </p>

          <a
            href={`/produto/${product.slug}`}
            onClick={handleOpenPage}
            className="mt-1.5 block font-display text-base font-semibold leading-snug text-neutral-950 hover:text-amber-700"
          >
            {product.name}
          </a>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-600">
            {product.shortDescription}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-2.5 border-t border-stone-100 p-4 pt-3">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-[11px] text-neutral-500">
              {product.priceOnRequest
                ? 'Orçamento personalizado'
                : product.saleMode === 'KIT'
                ? 'A partir de (estimado)'
                : 'Valor estimado'}
            </p>
            <p className="text-lg font-bold tabular-nums text-neutral-950">
              {product.priceOnRequest ? 'Sob consulta' : formatBRL(displayPrice)}
            </p>
          </div>
          <a
            href={`/produto/${product.slug}`}
            onClick={handleOpenPage}
            className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 hover:underline whitespace-nowrap"
          >
            Ver ficha →
          </a>
        </div>

        {/* Botão 1: Configurar / Adicionar à Lista */}
        <button
          type="button"
          onClick={() =>
            onConfigureClick
              ? onConfigureClick(product)
              : navigate(`/produto/${product.slug}`)
          }
          className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-neutral-950 bg-neutral-950 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 whitespace-nowrap"
        >
          {product.saleMode === 'KIT' ? (
            <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          ) : (
            <ClipboardList className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          )}
          <span>Configurar / Adicionar à Lista</span>
        </button>

        {/* Botão 2: Pedir este item direto no WhatsApp + Alternador de número */}
        <div className="relative">
          <div className="flex items-stretch gap-1">
            <a
              href={directWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => logDirectQuote(activeAttendant.formattedPhone)}
              className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
              <span>Pedir no WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setShowAttendantPicker((v) => !v)}
              aria-label="Escolher número WhatsApp da loja"
              aria-expanded={showAttendantPicker}
              className="flex min-h-10 items-center gap-1 rounded-lg border border-emerald-700 bg-emerald-50 px-2.5 text-[11px] font-semibold text-emerald-950 hover:bg-emerald-100 whitespace-nowrap"
            >
              <span className="font-mono">
                {activeAttendant.formattedPhone.slice(-4)}
              </span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>

          {showAttendantPicker && (
            <div className="mt-1.5 rounded-lg border border-stone-200 bg-[#FAFAFA] p-1.5 text-xs shadow-sm">
              <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                Escolha o WhatsApp de atendimento:
              </p>
              {settings.attendants.map((att, idx) => (
                <a
                  key={att.id}
                  href={buildSingleProductWhatsappUrl(att, {
                    product,
                    quantity: 1,
                    estimatedUnitPrice: displayPrice,
                    selectedVariant: defaultVariant,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setSelectedAttendantIndex(idx);
                    setShowAttendantPicker(false);
                    logDirectQuote(att.formattedPhone);
                  }}
                  className="flex items-center justify-between rounded-md px-2 py-1.5 font-medium text-neutral-800 hover:bg-emerald-50 hover:text-emerald-900"
                >
                  <span>{att.label}</span>
                  <span className="font-mono text-[11px] font-semibold text-emerald-700">
                    {att.formattedPhone}
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
