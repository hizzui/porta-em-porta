import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/catalog/ProductCard';
import { ProductConfigModal } from '../components/pdp/ProductConfigModal';
import { useRouter } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';
import { SHOWCASE_FILTERS } from '../data/products';
import { EnvironmentType, MaterialType, Product, SaleMode, ShowcaseFilterKey } from '../types/product';

const SALE_MODES: { value: SaleMode | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Todos os Tipos' },
  { value: 'KIT', label: 'Portas Montadas (Kits)' },
  { value: 'COMPONENT', label: 'Peças, Fechaduras & Puxadores' },
  { value: 'SERVICE', label: 'Serviço de Instalação' },
];

const MATERIALS: { value: MaterialType; label: string }[] = [
  { value: 'MADEIRA', label: 'Madeira Nobre' },
  { value: 'DIGITAL', label: 'Eletrônica / Digital' },
  { value: 'ACO_INOX', label: 'Aço Inox 304' },
  { value: 'SERVICO', label: 'Mão de Obra Técnica' },
];

const ENVIRONMENTS: { value: EnvironmentType; label: string }[] = [
  { value: 'INTERNA', label: 'Interna' },
  { value: 'EXTERNA', label: 'Externa' },
  { value: 'BANHEIRO', label: 'Banheiro' },
  { value: 'UNIVERSAL', label: 'Universal' },
];

const WIDTH_FILTERS: { value: number; label: string }[] = [
  { value: 60, label: '60 cm' },
  { value: 70, label: '70 cm' },
  { value: 80, label: '80 cm' },
  { value: 90, label: '90 cm' },
  { value: 120, label: 'Pivotante (100–140 cm)' },
];

export function CatalogPage() {
  const { search, navigate, resolveHref, getSearchParam } = useRouter();
  const { activeProducts } = useStore();

  const [showcaseFilter, setShowcaseFilter] = useState<ShowcaseFilterKey>('ALL');
  const [saleMode, setSaleMode] = useState<SaleMode | 'ALL'>('ALL');
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialType | 'ALL'>('ALL');
  const [selectedEnv, setSelectedEnv] = useState<EnvironmentType | 'ALL'>('ALL');
  const [selectedWidth, setSelectedWidth] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'RELEVANT' | 'PRICE_ASC' | 'PRICE_DESC'>('RELEVANT');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [modalProduct, setModalProduct] = useState<Product | null>(null);

  useEffect(() => {
    const filtroParam = getSearchParam('filtro') as ShowcaseFilterKey | null;
    if (filtroParam && SHOWCASE_FILTERS.some((f) => f.key === filtroParam)) {
      setShowcaseFilter(filtroParam);
    } else {
      setShowcaseFilter('ALL');
    }
  }, [search, getSearchParam]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = activeProducts.filter((p) => {
      if (showcaseFilter !== 'ALL' && !p.filterTags.includes(showcaseFilter)) return false;
      if (saleMode !== 'ALL' && p.saleMode !== saleMode) return false;
      if (selectedMaterial !== 'ALL' && p.material !== selectedMaterial) return false;
      if (selectedEnv !== 'ALL' && !p.environments.includes(selectedEnv)) return false;
      if (selectedWidth !== null) {
        if (selectedWidth === 120) {
          if (!p.availableWidthsCm.some((w) => w >= 100)) return false;
        } else if (!p.availableWidthsCm.includes(selectedWidth)) {
          return false;
        }
      }
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.shortDescription.toLowerCase().includes(q) &&
        !p.sku.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'PRICE_ASC') {
      return [...list].sort(
        (a, b) => (a.promotionalPrice ?? a.basePrice) - (b.promotionalPrice ?? b.basePrice)
      );
    }
    if (sortBy === 'PRICE_DESC') {
      return [...list].sort(
        (a, b) => (b.promotionalPrice ?? b.basePrice) - (a.promotionalPrice ?? a.basePrice)
      );
    }
    return list;
  }, [activeProducts, showcaseFilter, saleMode, selectedMaterial, selectedEnv, selectedWidth, query, sortBy]);

  const resetAllFilters = () => {
    setShowcaseFilter('ALL');
    setSaleMode('ALL');
    setSelectedMaterial('ALL');
    setSelectedEnv('ALL');
    setSelectedWidth(null);
    setQuery('');
    navigate('/catalogo');
  };

  const activeFilterCount =
    (showcaseFilter !== 'ALL' ? 1 : 0) +
    (saleMode !== 'ALL' ? 1 : 0) +
    (selectedMaterial !== 'ALL' ? 1 : 0) +
    (selectedEnv !== 'ALL' ? 1 : 0) +
    (selectedWidth !== null ? 1 : 0);

  const FilterControls = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-950">
          Linha / Categoria
        </h3>
        <div className="mt-2.5 flex flex-col gap-1">
          {SHOWCASE_FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setShowcaseFilter(f.key)}
              className={`rounded-md px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                showcaseFilter === f.key
                  ? 'bg-neutral-950 font-semibold text-amber-400'
                  : 'text-neutral-700 hover:bg-stone-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-950">
          Tipo de Item
        </h3>
        <div className="mt-2.5 flex flex-col gap-1.5">
          {SALE_MODES.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => setSaleMode(m.value)}
              className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                saleMode === m.value
                  ? 'border-neutral-950 bg-neutral-950 text-white'
                  : 'border-stone-200 bg-white text-neutral-700 hover:border-amber-600'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-950">
          Material / Tecnologia
        </h3>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {MATERIALS.map((mat) => {
            const active = selectedMaterial === mat.value;
            return (
              <button
                key={mat.value}
                type="button"
                onClick={() => setSelectedMaterial(active ? 'ALL' : mat.value)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-neutral-950 bg-neutral-950 text-white'
                    : 'border-stone-200 bg-white text-neutral-700 hover:border-amber-600'
                }`}
              >
                {mat.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-950">
          Ambiente
        </h3>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {ENVIRONMENTS.map((env) => {
            const active = selectedEnv === env.value;
            return (
              <button
                key={env.value}
                type="button"
                onClick={() => setSelectedEnv(active ? 'ALL' : env.value)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-neutral-950 bg-neutral-950 text-white'
                    : 'border-stone-200 bg-white text-neutral-700 hover:border-amber-600'
                }`}
              >
                {env.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-950">
          Dimensões da Folha
        </h3>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {WIDTH_FILTERS.map((w) => {
            const active = selectedWidth === w.value;
            return (
              <button
                key={w.value}
                type="button"
                onClick={() => setSelectedWidth(active ? null : w.value)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium tabular-nums transition-colors ${
                  active
                    ? 'border-neutral-950 bg-neutral-950 text-white'
                    : 'border-stone-200 bg-white text-neutral-700 hover:border-amber-600'
                }`}
              >
                {w.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetAllFilters}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-neutral-800 hover:bg-stone-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Limpar Filtros ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-neutral-900">
      <section className="border-b border-neutral-800 bg-[#111111] text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <nav className="mb-3 flex items-center gap-1.5 text-xs text-neutral-400">
            <a
              href={resolveHref('/')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="hover:text-white"
            >
              Início
            </a>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-amber-400">Catálogo de Orçamentos</span>
          </nav>

          <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {SHOWCASE_FILTERS.find((f) => f.key === showcaseFilter)?.label ?? 'Catálogo Completo'}
          </h1>
          <p className="mt-1 text-sm text-neutral-300">
            Configure suas portas, adicione fechaduras digitais, puxadores ou peças à lista e
            envie direto no WhatsApp.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="relative min-w-[220px] flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar porta, fechadura digital, puxador..."
              aria-label="Buscar no catálogo"
              className="w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-amber-600"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-900 lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filtros {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Ordenar catálogo"
              className="min-h-10 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-neutral-800 outline-none focus:border-amber-600"
            >
              <option value="RELEVANT">Mais relevantes</option>
              <option value="PRICE_ASC">Menor valor estimado</option>
              <option value="PRICE_DESC">Maior valor estimado</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <FilterControls />
            </div>
          </aside>

          <div className="lg:col-span-9">
            <p className="mb-4 text-xs font-medium text-neutral-500 tabular-nums">
              Exibindo {filteredProducts.length} item(ns) disponíveis para orçamento
            </p>

            {filteredProducts.length === 0 ? (
              <div className="rounded-xl border border-stone-200 bg-white px-6 py-14 text-center">
                <p className="font-display text-base font-semibold text-neutral-950">
                  Nenhum item corresponde aos filtros selecionados
                </p>
                <p className="mt-1 text-sm text-neutral-500">
                  Restaure os filtros ou chame nossa equipe no WhatsApp para projetos sob medida.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-neutral-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restaurar Catálogo Completo
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onConfigureClick={(prod) => setModalProduct(prod)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {mobileFiltersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filtros do catálogo"
          className="fixed inset-0 z-50 flex items-end bg-black/50 backdrop-blur-xs lg:hidden"
        >
          <div className="max-h-[85vh] w-full overflow-y-auto rounded-t-2xl bg-[#FAFAFA] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-stone-200 pb-3">
              <h2 className="font-display text-base font-semibold text-neutral-950">
                Filtrar Catálogo
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Fechar filtros"
                className="rounded-lg p-1.5 text-neutral-600 hover:bg-stone-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <FilterControls />
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full rounded-xl bg-neutral-950 py-3 text-sm font-semibold text-white"
            >
              Ver {filteredProducts.length} Item(ns)
            </button>
          </div>
        </div>
      )}

      <ProductConfigModal product={modalProduct} onClose={() => setModalProduct(null)} />
    </main>
  );
}
