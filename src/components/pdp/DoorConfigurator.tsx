import { useMemo, useState } from 'react';
import {
  Check,
  ClipboardList,
  Info,
  MessageCircle,
  Minus,
  Plus,
  Star,
  Wrench,
} from 'lucide-react';
import { useQuote } from '../../context/QuoteContext';
import { useStore } from '../../context/StoreContext';
import { CATEGORY_LABELS, OPENING_DIRECTION_LABELS } from '../../data/products';
import {
  ComponentVariant,
  KitConfiguration,
  OpeningDirection,
  Product,
} from '../../types/product';
import { formatBRL } from '../../utils/format';
import {
  buildSingleProductWhatsappUrl,
  LOCK_INSTALLATION_SERVICE_ESTIMATE,
} from '../../utils/whatsapp';
import { ResilientImage } from '../ui/ResilientImage';
import { OpeningDirectionSvg } from './OpeningDirectionSvg';

interface DoorConfiguratorProps {
  product: Product;
  compactModal?: boolean;
  onAddedToQuote?: () => void;
}

const STANDARD_OPENING_OPTIONS: { value: OpeningDirection; label: string }[] = [
  { value: 'RIGHT_IN', label: 'Direita (Abre p/ Dentro)' },
  { value: 'LEFT_IN', label: 'Esquerda (Abre p/ Dentro)' },
  { value: 'RIGHT_OUT', label: 'Direita (Abre p/ Fora)' },
  { value: 'LEFT_OUT', label: 'Esquerda (Abre p/ Fora)' },
];

const PIVOT_OPENING_OPTIONS: { value: OpeningDirection; label: string }[] = [
  { value: 'PIVOT_RIGHT', label: 'Pivô à Direita' },
  { value: 'PIVOT_LEFT', label: 'Pivô à Esquerda' },
];

export function DoorConfigurator({
  product,
  compactModal = false,
  onAddedToQuote,
}: DoorConfiguratorProps) {
  const { addKitToQuote, addComponentToQuote } = useQuote();
  const { settings, captureQuote } = useStore();
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const schema = product.kitSchema;

  const [selectedDim, setSelectedDim] = useState(
    schema?.dimensions[2] ?? schema?.dimensions[1] ?? schema?.dimensions[0]
  );
  const [openingDirection, setOpeningDirection] = useState<OpeningDirection>(
    schema?.isPivot ? 'PIVOT_RIGHT' : 'RIGHT_IN'
  );
  const [selectedFinish, setSelectedFinish] = useState(schema?.finishes[0]);
  const [selectedFrame, setSelectedFrame] = useState(
    schema?.frameOptions.find((f) => f.isDefault) ?? schema?.frameOptions[0]
  );
  const [selectedTrim, setSelectedTrim] = useState(
    schema?.trimOptions.find((t) => t.isDefault) ?? schema?.trimOptions[0]
  );
  const [selectedHardware, setSelectedHardware] = useState(
    schema?.hardwareOptions.find((h) => h.isDefault) ?? schema?.hardwareOptions[0]
  );
  const [includeLockInstallation, setIncludeLockInstallation] = useState(false);

  const [selectedVariant, setSelectedVariant] = useState<ComponentVariant | undefined>(
    product.variants?.[0]
  );

  const basePrice = product.promotionalPrice ?? product.basePrice;

  const estimatedUnitPrice = useMemo(() => {
    if (product.priceOnRequest) return 0;
    if (product.saleMode !== 'KIT') {
      return selectedVariant?.price ?? basePrice;
    }
    return (
      basePrice +
      (selectedDim?.priceDelta ?? 0) +
      (selectedFinish?.priceDelta ?? 0) +
      (selectedFrame?.priceDelta ?? 0) +
      (selectedTrim?.priceDelta ?? 0) +
      (selectedHardware?.priceDelta ?? 0)
    );
  }, [
    product.priceOnRequest,
    product.saleMode,
    selectedVariant,
    basePrice,
    selectedDim,
    selectedFinish,
    selectedFrame,
    selectedTrim,
    selectedHardware,
  ]);

  const estimatedTotal =
    product.priceOnRequest
      ? 0
      : (estimatedUnitPrice +
          (product.saleMode === 'KIT' && includeLockInstallation
            ? LOCK_INSTALLATION_SERVICE_ESTIMATE
            : 0)) *
        quantity;

  const currentKitConfig: KitConfiguration | undefined =
    product.saleMode === 'KIT' &&
    selectedDim &&
    selectedFinish &&
    selectedFrame &&
    selectedTrim &&
    selectedHardware
      ? {
          dimension: selectedDim,
          openingDirection,
          finish: selectedFinish,
          frameOption: selectedFrame,
          trimOption: selectedTrim,
          hardwareOption: selectedHardware,
          includeLockInstallation,
        }
      : undefined;

  const handleAddToList = () => {
    if (product.saleMode === 'KIT' && currentKitConfig) {
      addKitToQuote(product, currentKitConfig, estimatedUnitPrice, quantity);
      onAddedToQuote?.();
    } else if (selectedVariant) {
      addComponentToQuote(product, selectedVariant, quantity);
      onAddedToQuote?.();
    }
  };

  return (
    <div
      className={
        compactModal
          ? 'p-5 sm:p-6'
          : 'mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8 lg:pb-14'
      }
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* COLUNA ESQUERDA: Galeria + Ficha Técnica */}
        <div className={`space-y-5 lg:col-span-5 ${!compactModal ? 'lg:sticky lg:top-28' : ''}`}>
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white p-2.5">
            <div className="aspect-4/3 overflow-hidden rounded-lg bg-stone-100">
              <ResilientImage
                src={product.images[activeImage]}
                alt={product.name}
                fallbackTitle={product.name}
                className="h-full w-full object-cover"
              />
            </div>

            {product.images.length > 1 && (
              <div className="mt-2.5 flex gap-2">
                {product.images.map((img, i) => (
                  <button
                    key={`${product.id}-img-${i}`}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    aria-label={`Ver imagem ${i + 1}`}
                    className={`h-14 w-18 overflow-hidden rounded-lg border-2 transition-colors ${
                      activeImage === i
                        ? 'border-amber-600'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ResilientImage
                      src={img}
                      alt={`${product.name} vista ${i + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-900">
              Especificações Técnicas
            </h2>
            <dl className="mt-3 divide-y divide-stone-100 text-sm">
              {Object.entries(product.technicalSpecs).map(([key, value]) => (
                <div key={key} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-neutral-500">{key}</dt>
                  <dd className="text-right font-medium text-neutral-900 tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* COLUNA DIREITA: Configurador Passo a Passo ou Seletor Avulso */}
        <div className="space-y-5 lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-neutral-500">
              <span className="font-semibold text-amber-700">
                {product.saleMode === 'KIT'
                  ? 'Kit Configurável'
                  : product.saleMode === 'SERVICE'
                  ? 'Serviço Especializado'
                  : 'Peça / Ferragem'}
              </span>
              <span aria-hidden="true"> · </span>
              <span>{CATEGORY_LABELS[product.category]}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono">{product.sku}</span>
              {'stockQuantity' in product && (product as { stockQuantity: number }).stockQuantity <= 0 && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                    Sob Encomenda · Consultar Prazo
                  </span>
                </>
              )}
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl text-balance">
              {product.name}
            </h1>
            <div className="mt-2 flex items-center gap-2 text-xs text-neutral-600">
              <span className="inline-flex items-center gap-1 font-semibold text-neutral-900 tabular-nums">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                {product.rating.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{product.reviewCount} avaliações</span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
              {product.shortDescription}
            </p>
          </div>

          {/* MODO KIT MONTADO */}
          {product.saleMode === 'KIT' && schema && (
            <div className="space-y-4">
              {/* Passo 1: Largura / Dimensão */}
              <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-sm font-semibold text-neutral-950">
                    1. Largura / Dimensão da Folha
                  </h2>
                  <span className="text-xs text-neutral-500">
                    {schema.isPivot ? 'Pivotante' : 'Altura 210 cm'}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {schema.dimensions.map((dim) => {
                    const active = selectedDim?.id === dim.id;
                    return (
                      <button
                        key={dim.id}
                        type="button"
                        onClick={() => setSelectedDim(dim)}
                        className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                          active
                            ? 'border-neutral-950 bg-neutral-950 text-white'
                            : 'border-stone-200 bg-[#FAFAFA] text-neutral-900 hover:border-amber-600'
                        }`}
                      >
                        <span className="text-sm font-semibold tabular-nums">{dim.label}</span>
                        <span
                          className={`mt-1 text-xs tabular-nums ${
                            active ? 'text-amber-400' : 'text-neutral-500'
                          }`}
                        >
                          {product.priceOnRequest
                            ? 'Sob consulta'
                            : dim.priceDelta === 0
                            ? 'Incluso'
                            : `+ ${formatBRL(dim.priceDelta)}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {selectedDim && (
                  <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-amber-800">
                    <Info className="h-3.5 w-3.5 shrink-0" />
                    <span>{selectedDim.recommendedGap}</span>
                  </p>
                )}
              </div>

              {/* Passo 2: Lado de Abertura */}
              <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5">
                <h2 className="text-sm font-semibold text-neutral-950">
                  2. Lado de Abertura (Direita ou Esquerda)
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-center">
                  <div className="space-y-2">
                    {(schema.isPivot ? PIVOT_OPENING_OPTIONS : STANDARD_OPENING_OPTIONS).map(
                      (opt) => {
                        const active = openingDirection === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setOpeningDirection(opt.value)}
                            className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                              active
                                ? 'border-amber-600 bg-amber-50 text-amber-950'
                                : 'border-stone-200 bg-white text-neutral-700 hover:border-stone-400'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {active && <Check className="h-4 w-4 text-amber-700" />}
                          </button>
                        );
                      }
                    )}
                  </div>
                  <OpeningDirectionSvg direction={openingDirection} />
                </div>
              </div>

              {/* Passo 3: Acabamento */}
              <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5">
                <h2 className="text-sm font-semibold text-neutral-950">3. Acabamento / Madeira</h2>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {schema.finishes.map((fin) => {
                    const active = selectedFinish?.id === fin.id;
                    return (
                      <button
                        key={fin.id}
                        type="button"
                        onClick={() => setSelectedFinish(fin)}
                        className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
                          active
                            ? 'border-neutral-950 bg-stone-50 ring-1 ring-neutral-950'
                            : 'border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        <span
                          className="h-6 w-6 shrink-0 rounded-full border border-stone-300 shadow-inner"
                          style={{ backgroundColor: fin.hexColor }}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-neutral-900">
                            {fin.label}
                          </p>
                          <p className="text-[11px] tabular-nums text-neutral-500">
                            {product.priceOnRequest
                              ? 'Sob consulta'
                              : fin.priceDelta === 0
                              ? 'Incluso'
                              : `+ ${formatBRL(fin.priceDelta)}`}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Passo 4: Batente, Guarnição, Ferragens e Instalação */}
              <div className="space-y-4 rounded-xl border border-stone-200 bg-white p-4 sm:p-5">
                <h2 className="text-sm font-semibold text-neutral-950">
                  4. Batente, Guarnição, Ferragens & Serviço
                </h2>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Batente / Caixonete
                  </p>
                  <div className="space-y-2">
                    {schema.frameOptions.map((opt) => {
                      const active = selectedFrame?.id === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedFrame(opt)}
                          className={`flex w-full items-start justify-between rounded-lg border p-3 text-left transition-colors ${
                            active
                              ? 'border-amber-600 bg-amber-50/70'
                              : 'border-stone-200 hover:border-stone-300'
                          }`}
                        >
                          <div className="pr-4">
                            <p className="text-xs font-semibold text-neutral-900">
                              {opt.label}
                              {opt.note && (
                                <span className="ml-2 text-amber-700">· {opt.note}</span>
                              )}
                            </p>
                            <p className="mt-0.5 text-xs text-neutral-500">{opt.description}</p>
                          </div>
                          <span className="shrink-0 text-xs font-semibold tabular-nums text-neutral-900">
                            {product.priceOnRequest
                              ? 'Consultar'
                              : opt.priceDelta === 0
                              ? 'R$ 0'
                              : `+ ${formatBRL(opt.priceDelta)}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Guarnição / Alisar
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {schema.trimOptions.map((opt) => {
                      const active = selectedTrim?.id === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedTrim(opt)}
                          className={`flex flex-col justify-between rounded-lg border p-3 text-left transition-colors ${
                            active
                              ? 'border-amber-600 bg-amber-50/70'
                              : 'border-stone-200 hover:border-stone-300'
                          }`}
                        >
                          <span className="text-xs font-semibold text-neutral-900">{opt.label}</span>
                          <span className="mt-2 text-xs font-bold tabular-nums text-amber-800">
                            {product.priceOnRequest
                              ? 'Consultar'
                              : opt.priceDelta === 0
                              ? 'Sem custo'
                              : `+ ${formatBRL(opt.priceDelta)}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Ferragens / Fechadura Digital / Puxador
                  </p>
                  <div className="space-y-2">
                    {schema.hardwareOptions.map((opt) => {
                      const active = selectedHardware?.id === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedHardware(opt)}
                          className={`flex w-full items-start justify-between rounded-lg border p-3 text-left transition-colors ${
                            active
                              ? 'border-amber-600 bg-amber-50/70'
                              : 'border-stone-200 hover:border-stone-300'
                          }`}
                        >
                          <div className="pr-4">
                            <p className="text-xs font-semibold text-neutral-900">
                              {opt.label}
                              {opt.note && (
                                <span className="ml-2 text-amber-700">· {opt.note}</span>
                              )}
                            </p>
                            <p className="mt-0.5 text-xs text-neutral-500">{opt.description}</p>
                          </div>
                          <span className="shrink-0 text-xs font-semibold tabular-nums text-neutral-900">
                            {product.priceOnRequest
                              ? 'Consultar'
                              : opt.priceDelta === 0
                              ? 'R$ 0'
                              : `+ ${formatBRL(opt.priceDelta)}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Serviço Opcional de Instalação de Fechadura */}
                <label className="flex cursor-pointer items-start justify-between gap-3 rounded-lg border border-stone-200 bg-[#FAFAFA] p-3.5 transition-colors hover:border-amber-600">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={includeLockInstallation}
                      onChange={(e) => setIncludeLockInstallation(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-amber-700"
                    />
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-neutral-950">
                        <Wrench className="h-3.5 w-3.5 text-amber-700" />
                        <span>Incluir Serviço de Instalação de Fechadura no orçamento</span>
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        Nossa equipe técnica agenda a instalação após a entrega da porta.
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-bold tabular-nums text-neutral-900">
                    {product.priceOnRequest
                      ? 'Consultar'
                      : `+ ${formatBRL(LOCK_INSTALLATION_SERVICE_ESTIMATE)}`}
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* MODO PEÇA AVULSA OU SERVIÇO */}
          {product.saleMode !== 'KIT' && product.variants && (
            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-neutral-950">
                Selecione a Opção ({product.variants[0]?.attributeName})
              </h2>
              <div className="mt-3 space-y-2.5">
                {product.variants.map((variant) => {
                  const active = selectedVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`flex w-full items-center justify-between rounded-lg border p-3.5 text-left transition-colors ${
                        active
                          ? 'border-neutral-950 bg-stone-50 ring-1 ring-neutral-950'
                          : 'border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {variant.hexColor && (
                          <span
                            className="h-5 w-5 shrink-0 rounded-full border border-stone-300"
                            style={{ backgroundColor: variant.hexColor }}
                          />
                        )}
                        <div>
                          <p className="text-sm font-semibold text-neutral-900">{variant.label}</p>
                          <p className="font-mono text-xs text-neutral-500">{variant.sku}</p>
                        </div>
                      </div>
                      <span className="text-sm font-bold tabular-nums text-neutral-950">
                        {formatBRL(variant.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* RESUMO ESTIMADO + ADICIONAR À LISTA OU ENVIAR NO WHATSAPP */}
          <div className="rounded-xl border border-stone-300 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <p className="text-xs font-medium text-neutral-500">
                  {product.priceOnRequest
                    ? 'Orçamento personalizado'
                    : 'Valor Estimado (Fechamento no WhatsApp)'}
                </p>
                <p className="font-display text-3xl font-bold tracking-tight tabular-nums text-neutral-950">
                  {product.priceOnRequest ? 'Sob consulta' : formatBRL(estimatedTotal)}
                </p>
              </div>

              <div className="flex items-center rounded-lg border border-stone-300 bg-[#FAFAFA]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-10 w-10 items-center justify-center text-neutral-700 hover:text-neutral-950"
                  aria-label="Diminuir quantidade"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex h-10 w-10 items-center justify-center text-neutral-700 hover:text-neutral-950"
                  aria-label="Aumentar quantidade"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {product.saleMode === 'KIT' && currentKitConfig && (
              <div className="mt-3 border-b border-stone-100 pb-3 text-xs leading-relaxed text-neutral-600">
                <span className="font-semibold text-neutral-900">Resumo configurado: </span>
                {currentKitConfig.dimension.label} ({currentKitConfig.finish.label}) ·{' '}
                {OPENING_DIRECTION_LABELS[currentKitConfig.openingDirection]} ·{' '}
                {currentKitConfig.frameOption.label} · {currentKitConfig.trimOption.label} ·{' '}
                {currentKitConfig.hardwareOption.label}
                {currentKitConfig.includeLockInstallation && ' · + Instalação de Fechadura'}
              </div>
            )}

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={handleAddToList}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
              >
                <ClipboardList className="h-4 w-4 shrink-0 text-amber-400" />
                Adicionar à Lista de Orçamento
              </button>

              <p className="pt-1 text-center text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                Ou envie este item direto agora no WhatsApp:
              </p>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {settings.attendants.map((att) => (
                  <a
                    key={att.id}
                    href={buildSingleProductWhatsappUrl(att, {
                      product,
                      quantity,
                      estimatedUnitPrice,
                      kitConfiguration: currentKitConfig,
                      selectedVariant,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      const effectiveUnit =
                        estimatedUnitPrice +
                        (product.saleMode === 'KIT' && includeLockInstallation
                          ? LOCK_INSTALLATION_SERVICE_ESTIMATE
                          : 0);
                      captureQuote({
                        source: 'SITE',
                        customerName: 'Cliente Configurador',
                        customerPhone: '',
                        customerNeighborhood: '',
                        attendantPhone: att.formattedPhone,
                        items: [
                          {
                            productId: product.id,
                            sku: product.sku,
                            name: product.name,
                            quantity,
                            unitPrice: product.priceOnRequest ? 0 : effectiveUnit,
                            priceOnRequest: product.priceOnRequest,
                            measure: currentKitConfig
                              ? currentKitConfig.dimension.label
                              : 'Padrão',
                            openingSide: currentKitConfig
                              ? OPENING_DIRECTION_LABELS[currentKitConfig.openingDirection]
                              : 'N/A',
                            specsSummary: currentKitConfig
                              ? `${currentKitConfig.finish.label} · ${currentKitConfig.frameOption.label} · ${currentKitConfig.trimOption.label} · ${currentKitConfig.hardwareOption.label}${
                                  currentKitConfig.includeLockInstallation
                                    ? ' · + Instalação de Fechadura'
                                    : ''
                                }`
                              : selectedVariant
                              ? `${selectedVariant.attributeName}: ${selectedVariant.label}`
                              : '',
                          },
                        ],
                      });
                    }}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    <span>Pedir p/ {att.formattedPhone}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Barra sticky mobile apenas na página PDP (compacta <= 64px) */}
      {!compactModal && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-between border-t border-stone-200 bg-white/95 px-4 backdrop-blur-xs lg:hidden">
          <div>
            <p className="text-[11px] text-neutral-500">Estimado ({quantity}×)</p>
            <p className="text-base font-bold tabular-nums text-neutral-950">
              {product.priceOnRequest ? 'Sob consulta' : formatBRL(estimatedTotal)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddToList}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-neutral-950 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0"
          >
            <ClipboardList className="h-4 w-4 text-amber-400" />
            Adicionar à Lista
          </button>
        </div>
      )}
    </div>
  );
}
