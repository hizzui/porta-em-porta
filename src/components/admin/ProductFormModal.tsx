import { useState } from 'react';
import { ImagePlus, Loader2, Plus, Trash2, Upload, X } from 'lucide-react';
import { HERO_DOOR_IMAGE } from '../../data/products';
import { uploadImageToStorage } from '../../lib/supabase';
import { AdminProduct } from '../../types/admin';
import {
  MaterialType,
  ProductCategory,
  SaleMode,
  ShowcaseFilterKey,
} from '../../types/product';
import { TooltipHelp } from './TooltipHelp';

interface ProductFormModalProps {
  initialProduct?: AdminProduct | null;
  onSave: (product: AdminProduct) => void;
  onClose: () => void;
}

const ADMIN_CATEGORIES: {
  label: string;
  category: ProductCategory;
  saleMode: SaleMode;
  filterTags: ShowcaseFilterKey[];
}[] = [
  {
    label: 'Portas Pivotantes',
    category: 'PORTA_PIVOTANTE',
    saleMode: 'KIT',
    filterTags: ['PORTA_PIVOTANTE', 'KIT_MONTADO'],
  },
  {
    label: 'Portas de Correr',
    category: 'PORTA_CORRER',
    saleMode: 'KIT',
    filterTags: ['PORTA_CORRER', 'KIT_MONTADO'],
  },
  {
    label: 'Kits Montados',
    category: 'KIT_PORTA_MADEIRA',
    saleMode: 'KIT',
    filterTags: ['KIT_MONTADO'],
  },
  {
    label: 'Fechaduras Digitais & Puxadores',
    category: 'FECHADURA_DIGITAL',
    saleMode: 'COMPONENT',
    filterTags: ['FECHADURA_DIGITAL_PUXADOR', 'PECA_AVULSA'],
  },
  {
    label: 'Peças Avulsas',
    category: 'FOLHA_AVULSA',
    saleMode: 'COMPONENT',
    filterTags: ['PECA_AVULSA'],
  },
  {
    label: 'Serviços de Instalação',
    category: 'SERVICO_INSTALACAO',
    saleMode: 'SERVICE',
    filterTags: ['FECHADURA_DIGITAL_PUXADOR'],
  },
];

const MATERIAL_OPTIONS = [
  'Madeira Maciça',
  'Madeira Semi-oca',
  'Alumínio',
  'Vidro Temperado',
  'Aço/Inox',
  'PVC',
];

const MEASURE_OPTIONS = [
  '60x210cm',
  '70x210cm',
  '80x210cm',
  '90x210cm',
  '100x210cm',
  '120x210cm',
  'Sob Medida',
];

const OPENING_SIDE_OPTIONS = ['Direita', 'Esquerda', 'Ambidestro / Não se aplica'];

const FINISH_OPTIONS = [
  'Natural/Verniz',
  'Branco',
  'Preto Fosco',
  'Inox Escovado',
  'Cru/Para Pintura',
];

const KIT_COMPOSITION_OPTIONS = [
  'Folha da Porta',
  'Batente/Marco',
  'Guarnição/Alizar',
  'Dobradiças',
  'Fechadura',
  'Puxador',
];

function mapMaterialToEnum(label: string): MaterialType {
  if (label === 'Alumínio') return 'ALUMINIO';
  if (label === 'Aço/Inox') return 'ACO_INOX';
  if (label === 'Vidro Temperado' || label === 'PVC') return 'ALUMINIO';
  return 'MADEIRA';
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function ProductFormModal({ initialProduct, onSave, onClose }: ProductFormModalProps) {
  const isEditing = Boolean(initialProduct);

  const initialCatMatch =
    ADMIN_CATEGORIES.find((c) => c.category === initialProduct?.category) ??
    ADMIN_CATEGORIES[2];

  const [name, setName] = useState(initialProduct?.name ?? '');
  const [sku, setSku] = useState(
    initialProduct?.sku ?? `PEP-${Math.floor(100 + Math.random() * 899)}`
  );
  const [selectedCategoryLabel, setSelectedCategoryLabel] = useState(initialCatMatch.label);
  const [shortDescription, setShortDescription] = useState(
    initialProduct?.shortDescription ?? ''
  );

  const [materialLabel, setMaterialLabel] = useState(
    initialProduct?.materialLabel ?? 'Madeira Semi-oca'
  );
  const [measuresList, setMeasuresList] = useState<string[]>(
    initialProduct?.measuresList ?? ['70x210cm', '80x210cm', '90x210cm']
  );
  const [openingSides, setOpeningSides] = useState<string[]>(
    initialProduct?.openingSides ?? ['Direita', 'Esquerda']
  );
  const [finishesList, setFinishesList] = useState<string[]>(
    initialProduct?.finishesList ?? ['Natural/Verniz', 'Branco']
  );
  const [kitComposition, setKitComposition] = useState<string[]>(
    initialProduct?.kitComposition ?? ['Folha da Porta', 'Batente/Marco', 'Guarnição/Alizar']
  );

  const [basePrice, setBasePrice] = useState(
    initialProduct ? String(initialProduct.promotionalPrice ?? initialProduct.basePrice) : '890'
  );
  const [installmentPrice, setInstallmentPrice] = useState(
    initialProduct?.installmentPrice ? String(initialProduct.installmentPrice) : ''
  );
  const [priceOnRequest, setPriceOnRequest] = useState(Boolean(initialProduct?.priceOnRequest));
  const [stockQuantity, setStockQuantity] = useState(
    initialProduct ? String(initialProduct.stockQuantity) : '10'
  );
  const [minStockAlert, setMinStockAlert] = useState(
    initialProduct ? String(initialProduct.minStockAlert) : '3'
  );

  const [mainImage, setMainImage] = useState(initialProduct?.images[0] ?? HERO_DOOR_IMAGE);
  const [galleryImages, setGalleryImages] = useState<string[]>(
    initialProduct?.images.slice(1) ?? []
  );
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [featured, setFeatured] = useState(initialProduct?.featured ?? true);
  const [isActive, setIsActive] = useState(initialProduct?.isActive ?? true);
  const [uploadingTarget, setUploadingTarget] = useState<'main' | 'gallery' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeCatConfig =
    ADMIN_CATEGORIES.find((c) => c.label === selectedCategoryLabel) ?? ADMIN_CATEGORIES[0];

  const toggleInArray = (list: string[], value: string, setter: (v: string[]) => void) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const handleImageFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'main' | 'gallery'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setUploadingTarget(target);
    try {
      const res = await uploadImageToStorage(file, 'products');
      if (res.error || !res.url) {
        setErrorMsg(`Falha ao enviar imagem para o Storage: ${res.error ?? 'Erro desconhecido'}`);
        return;
      }
      if (target === 'main') {
        setMainImage(res.url);
      } else {
        setGalleryImages((prev) => [...prev, res.url]);
      }
    } finally {
      setUploadingTarget(null);
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !sku.trim()) {
      setErrorMsg('Preencha o Nome do Produto e o Código/SKU interno.');
      return;
    }

    const parsedPrice = priceOnRequest ? 0 : Math.max(0, Number(basePrice) || 0);
    const parsedInstallment = installmentPrice ? Math.max(0, Number(installmentPrice) || 0) : undefined;
    const parsedStock = Math.max(0, parseInt(stockQuantity, 10) || 0);
    const parsedMinStock = Math.max(0, parseInt(minStockAlert, 10) || 0);

    const widthsCm = measuresList
      .map((m) => parseInt(m, 10))
      .filter((n) => !Number.isNaN(n));
    const finalWidths = widthsCm.length > 0 ? widthsCm : [80];

    const isKit = activeCatConfig.saleMode === 'KIT';
    const isPivot = activeCatConfig.category === 'PORTA_PIVOTANTE';

    const builtKitSchema =
      initialProduct?.kitSchema && isKit
        ? initialProduct.kitSchema
        : isKit
        ? {
            isPivot,
            dimensions: measuresList.map((m, idx) => {
              const w = parseInt(m, 10) || 80;
              return {
                id: `dim-${idx}-${w}`,
                label: m === 'Sob Medida' ? 'Sob Medida (Projeto)' : m.replace('x', ' × '),
                recommendedGap:
                  m === 'Sob Medida'
                    ? 'Vão conferido pela nossa equipe técnica'
                    : `Vão ideal na alvenaria: ${w + 6} × 215 cm`,
                widthCm: w,
                heightCm: 210,
                priceDelta: idx * 60,
              };
            }),
            finishes: (finishesList.length ? finishesList : ['Natural/Verniz']).map((fin, idx) => ({
              id: `fin-${idx}`,
              label: fin,
              hexColor:
                fin === 'Branco'
                  ? '#F5F5F4'
                  : fin === 'Preto Fosco'
                  ? '#18181B'
                  : fin === 'Inox Escovado'
                  ? '#D4D4D8'
                  : '#9C6B3B',
              priceDelta: idx === 0 ? 0 : 180,
            })),
            frameOptions: [
              {
                id: 'frm-std',
                label: kitComposition.includes('Batente/Marco')
                  ? 'Batente Regulável Incluso (12 a 15 cm)'
                  : 'Batente Regulável 12 a 15 cm',
                description: 'Alvenaria padrão com borracha amortecedora.',
                priceDelta: kitComposition.includes('Batente/Marco') ? 0 : 260,
                isDefault: true,
              },
              {
                id: 'frm-none',
                label: 'Sem Batente (Somente a Folha)',
                description: 'Para instalação em marco existente.',
                priceDelta: 0,
              },
            ],
            trimOptions: [
              {
                id: 'trm-std',
                label: 'Guarnição / Alizar 2 Lados (7 cm)',
                description: 'Acabamento frente e verso.',
                priceDelta: kitComposition.includes('Guarnição/Alizar') ? 0 : 145,
                isDefault: true,
              },
              {
                id: 'trm-none',
                label: 'Sem Guarnição',
                description: 'Não incluir vistas/alisares.',
                priceDelta: 0,
              },
            ],
            hardwareOptions: [
              {
                id: 'hrd-std',
                label: kitComposition.includes('Fechadura')
                  ? 'Fechadura + Dobradiças Inclusas'
                  : 'Kit Fechadura Inox + 3 Dobradiças',
                description: 'Usinagem preparada na fábrica.',
                priceDelta: kitComposition.includes('Fechadura') ? 0 : 175,
                isDefault: true,
              },
              {
                id: 'hrd-dig',
                label: 'Upgrade: Fechadura Digital Biométrica',
                description: 'Abertura por biometria, senha e tag.',
                priceDelta: 890,
              },
            ],
          }
        : undefined;

    const builtVariants =
      !isKit && initialProduct?.variants
        ? initialProduct.variants.map((v, i) => (i === 0 ? { ...v, price: parsedPrice } : v))
        : !isKit
        ? [
            {
              id: `var-${Date.now()}`,
              sku: sku.trim(),
              label: finishesList[0] ? `${materialLabel} — ${finishesList[0]}` : materialLabel,
              attributeName: 'Especificação',
              price: parsedPrice,
            },
          ]
        : undefined;

    const finalImages = [mainImage || HERO_DOOR_IMAGE, ...galleryImages.filter(Boolean)];

    const savedProduct: AdminProduct = {
      id: initialProduct?.id ?? `prod-custom-${Date.now()}`,
      slug: initialProduct?.slug ?? `${slugify(name)}-${Date.now().toString().slice(-4)}`,
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      shortDescription:
        shortDescription.trim() ||
        `${name.trim()} em ${materialLabel}. Orçamento rápido direto no WhatsApp PORTA EM PORTA.`,
      saleMode: activeCatConfig.saleMode,
      filterTags: activeCatConfig.filterTags,
      category: activeCatConfig.category,
      material:
        activeCatConfig.category === 'FECHADURA_DIGITAL'
          ? 'DIGITAL'
          : activeCatConfig.category === 'SERVICO_INSTALACAO'
          ? 'SERVICO'
          : mapMaterialToEnum(materialLabel),
      environments: initialProduct?.environments ?? ['INTERNA', 'EXTERNA'],
      availableWidthsCm: finalWidths,
      basePrice: parsedPrice,
      promotionalPrice: undefined,
      priceOnRequest,
      images: finalImages,
      rating: initialProduct?.rating ?? 5.0,
      reviewCount: initialProduct?.reviewCount ?? 1,
      technicalSpecs: {
        Material: materialLabel,
        'Medidas Disponíveis': measuresList.join(', ') || 'Sob Consulta',
        'Lado de Abertura': openingSides.join(', ') || 'Universal',
        'Acabamentos': finishesList.join(', ') || 'Padrão',
        ...(isKit && kitComposition.length > 0
          ? { 'Composição do Kit': kitComposition.join(', ') }
          : {}),
      },
      kitSchema: builtKitSchema,
      variants: builtVariants,
      isActive,
      featured,
      stockQuantity: parsedStock,
      minStockAlert: parsedMinStock,
      installmentPrice: parsedInstallment,
      promoBadge: initialProduct?.promoBadge,
      materialLabel,
      measuresList,
      openingSides,
      finishesList,
      kitComposition: isKit ? kitComposition : [],
      quoteCount: initialProduct?.quoteCount ?? 0,
    };

    onSave(savedProduct);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Editar Produto' : 'Cadastrar Nova Porta ou Peça'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-xs sm:p-6"
    >
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-[#FAFAFA] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 bg-[#111111] px-6 py-4 text-white">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
              Catálogo PORTA EM PORTA
            </p>
            <h2 className="font-display text-base font-semibold">
              {isEditing ? `Editar Produto · ${initialProduct?.sku}` : 'Cadastrar Nova Porta / Peça'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar formulário"
            className="rounded-lg p-1.5 text-neutral-300 hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form id="admin-product-form" onSubmit={handleSubmit} className="flex-1 space-y-6 overflow-y-auto p-6">
          {errorMsg && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
              {errorMsg}
            </div>
          )}

          {/* 1. Informações Básicas */}
          <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-neutral-950">
              1. Informações Básicas
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-6">
                <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                  Nome do Produto *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Porta Pivotante Maciça Ripada Freijó"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                  Código / SKU *
                </label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="PEP-PIV-120"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 font-mono text-sm uppercase outline-none focus:border-amber-600"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                  Categoria *
                </label>
                <select
                  value={selectedCategoryLabel}
                  onChange={(e) => setSelectedCategoryLabel(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-amber-600"
                >
                  {ADMIN_CATEGORIES.map((c) => (
                    <option key={c.label} value={c.label}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                Descrição Comercial
              </label>
              <textarea
                rows={3}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Descreva os diferenciais da madeira, vedação, usinagem ou tecnologia da fechadura..."
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
              />
            </div>
          </section>

          {/* 2. Especificações Técnicas de Portas / Peças */}
          <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-neutral-950">
              2. Especificações Técnicas de Portas & Peças
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                  Material
                </label>
                <select
                  value={materialLabel}
                  onChange={(e) => setMaterialLabel(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-amber-600"
                >
                  {MATERIAL_OPTIONS.map((mat) => (
                    <option key={mat} value={mat}>
                      {mat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                  Lado de Abertura
                  <TooltipHelp text="Indica de qual lado ficam as dobradiças ou pivô quando o cliente observa a porta de fora. Para fechaduras ou peças simétricas, marque 'Ambidestro / Não se aplica'." />
                </label>
                <div className="flex flex-wrap gap-2">
                  {OPENING_SIDE_OPTIONS.map((side) => {
                    const active = openingSides.includes(side);
                    return (
                      <button
                        key={side}
                        type="button"
                        onClick={() => toggleInArray(openingSides, side, setOpeningSides)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? 'border-neutral-950 bg-neutral-950 text-amber-400'
                            : 'border-stone-200 bg-[#FAFAFA] text-neutral-700 hover:border-amber-600'
                        }`}
                      >
                        {side}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Medidas Disponíveis */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                Medidas Disponíveis (Seleção Múltipla)
              </label>
              <div className="flex flex-wrap gap-2">
                {MEASURE_OPTIONS.map((m) => {
                  const active = measuresList.includes(m);
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => toggleInArray(measuresList, m, setMeasuresList)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium tabular-nums transition-colors ${
                        active
                          ? 'border-neutral-950 bg-neutral-950 text-white'
                          : 'border-stone-200 bg-[#FAFAFA] text-neutral-700 hover:border-amber-600'
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Acabamento / Cor */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                Acabamento / Cor
              </label>
              <div className="flex flex-wrap gap-2">
                {FINISH_OPTIONS.map((fin) => {
                  const active = finishesList.includes(fin);
                  return (
                    <button
                      key={fin}
                      type="button"
                      onClick={() => toggleInArray(finishesList, fin, setFinishesList)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-amber-600 bg-amber-50 text-amber-950'
                          : 'border-stone-200 bg-[#FAFAFA] text-neutral-700 hover:border-amber-600'
                      }`}
                    >
                      {fin}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Composição para Kits Montados */}
            {activeCatConfig.saleMode === 'KIT' && (
              <div className="border-t border-stone-100 pt-4">
                <label className="mb-2 block text-xs font-semibold text-neutral-700">
                  Composição do Kit (O que acompanha o item)
                  <TooltipHelp text="Marque os componentes inclusos no preço base do kit. O 'Batente/Marco' é a moldura fixada na parede (caixonete) e a 'Guarnição/Alizar' é o acabamento que cobre a junção com a alvenaria." />
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {KIT_COMPOSITION_OPTIONS.map((comp) => {
                    const checked = kitComposition.includes(comp);
                    return (
                      <label
                        key={comp}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                          checked
                            ? 'border-amber-600 bg-amber-50/70 text-neutral-950'
                            : 'border-stone-200 bg-[#FAFAFA] text-neutral-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleInArray(kitComposition, comp, setKitComposition)}
                          className="h-4 w-4 accent-amber-600"
                        />
                        <span>{comp}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* 3. Preços e Estoque */}
          <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-neutral-950">
              3. Preços e Controle de Estoque
            </h3>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-stone-200 bg-[#FAFAFA] px-4 py-3">
              <span className="text-xs font-semibold text-neutral-900">
                Ocultar preço e exibir &ldquo;Sob Consulta&rdquo;
                <TooltipHelp text="Ative para portas monumentais, sob medida ou projetos onde o preço varia conforme o vão. O cliente ainda pode montar o pedido e enviar direto no WhatsApp." />
              </span>
              <input
                type="checkbox"
                checked={priceOnRequest}
                onChange={(e) => setPriceOnRequest(e.target.checked)}
                className="h-4 w-4 accent-amber-600"
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                  Preço à Vista (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  disabled={priceOnRequest}
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 font-mono text-sm outline-none focus:border-amber-600 disabled:bg-stone-100 disabled:text-neutral-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                  Preço Parcelado (Opcional)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  disabled={priceOnRequest}
                  value={installmentPrice}
                  onChange={(e) => setInstallmentPrice(e.target.value)}
                  placeholder="Ex: 949.00"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 font-mono text-sm outline-none focus:border-amber-600 disabled:bg-stone-100 disabled:text-neutral-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                  Quantidade em Estoque
                </label>
                <input
                  type="number"
                  min="0"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 font-mono text-sm outline-none focus:border-amber-600"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                  Alerta Estoque Mínimo
                  <TooltipHelp text="Quando a quantidade em estoque ficar igual ou abaixo deste número, o painel exibirá um alerta amarelo/vermelho no Dashboard e no Controle de Estoque." />
                </label>
                <input
                  type="number"
                  min="0"
                  value={minStockAlert}
                  onChange={(e) => setMinStockAlert(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 font-mono text-sm outline-none focus:border-amber-600"
                />
              </div>
            </div>
          </section>

          {/* 4. Mídia e Visibilidade */}
          <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-neutral-950">
              4. Mídia, Galeria e Visibilidade na Vitrine
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-8">
                <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                  URL da Foto Principal
                </label>
                <input
                  type="text"
                  value={mainImage}
                  onChange={(e) => setMainImage(e.target.value)}
                  placeholder="Cole a URL da imagem ou envie um arquivo ao lado"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-stone-300 bg-[#FAFAFA] px-3 py-2 text-xs font-semibold text-neutral-800 hover:border-amber-600">
                  {uploadingTarget === 'main' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-amber-700" />
                      <span>Enviando ao Storage...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 text-amber-700" />
                      <span>Enviar Foto (Storage)</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingTarget !== null}
                    onChange={(e) => handleImageFileUpload(e, 'main')}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Galeria Secundária */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                Fotos Secundárias (Ex: Porta Instalada / Detalhe da Ferragem)
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={newGalleryUrl}
                  onChange={(e) => setNewGalleryUrl(e.target.value)}
                  placeholder="Cole URL de foto adicional..."
                  className="flex-1 min-w-[200px] rounded-lg border border-stone-300 px-3 py-2 text-xs outline-none focus:border-amber-600"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newGalleryUrl.trim()) {
                      setGalleryImages((prev) => [...prev, newGalleryUrl.trim()]);
                      setNewGalleryUrl('');
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-neutral-950 px-3 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
                >
                  <Plus className="h-3.5 w-3.5" /> Adicionar URL
                </button>
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-300 bg-[#FAFAFA] px-3 py-2 text-xs font-semibold text-neutral-800 hover:border-amber-600">
                  {uploadingTarget === 'gallery' ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-700" />
                      <span>Enviando...</span>
                    </>
                  ) : (
                    <>
                      <ImagePlus className="h-3.5 w-3.5 text-amber-700" />
                      <span>Upload Storage</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingTarget !== null}
                    onChange={(e) => handleImageFileUpload(e, 'gallery')}
                    className="hidden"
                  />
                </label>
              </div>

              {galleryImages.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {galleryImages.map((img, idx) => (
                    <div
                      key={idx}
                      className="relative h-16 w-20 overflow-hidden rounded-lg border border-stone-200 bg-stone-100"
                    >
                      <img src={img} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label="Remover foto da galeria"
                        className="absolute right-1 top-1 rounded bg-black/70 p-0.5 text-white hover:bg-red-600"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-stone-200 bg-[#FAFAFA] px-4 py-3">
                <span className="text-xs font-semibold text-neutral-900">
                  Destacar na Vitrine Principal
                </span>
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 accent-amber-600"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-stone-200 bg-[#FAFAFA] px-4 py-3">
                <span className="text-xs font-semibold text-neutral-900">
                  Produto Ativo (Visível no Site)
                </span>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
              </label>
            </div>
          </section>
        </form>

        {/* Footer */}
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
            form="admin-product-form"
            className="rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-neutral-950 transition-colors hover:bg-amber-400"
          >
            {isEditing ? 'Salvar Alterações' : 'Cadastrar na Loja'}
          </button>
        </div>
      </div>
    </div>
  );
}
