import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CATEGORY_LABELS } from '../../data/products';
import { AdminProduct } from '../../types/admin';
import { formatBRL } from '../../utils/format';
import { ResilientImage } from '../ui/ResilientImage';
import { ProductFormModal } from './ProductFormModal';

interface AdminCatalogSectionProps {
  externalCreateTrigger?: number;
}

export function AdminCatalogSection({ externalCreateTrigger = 0 }: AdminCatalogSectionProps) {
  const { products, saveProduct, deleteProduct, toggleProductActive } = useStore();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'HIDDEN' | 'LOW_STOCK'>(
    'ALL'
  );
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [creatingNew, setCreatingNew] = useState(false);
  const [lastTrigger, setLastTrigger] = useState(externalCreateTrigger);

  if (externalCreateTrigger !== lastTrigger) {
    setLastTrigger(externalCreateTrigger);
    setEditingProduct(null);
    setCreatingNew(true);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter === 'ACTIVE' && !p.isActive) return false;
      if (statusFilter === 'HIDDEN' && p.isActive) return false;
      if (statusFilter === 'LOW_STOCK' && p.stockQuantity > p.minStockAlert) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.sku.toLowerCase().includes(q) &&
        !CATEGORY_LABELS[p.category].toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [products, query, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-neutral-950">
            Catálogo de Produtos & Estoque
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Cadastre portas, fechaduras digitais, puxadores e serviços ou pause itens sem estoque.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setCreatingNew(true);
          }}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#111111] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 whitespace-nowrap"
        >
          <Plus className="h-4 w-4 text-amber-400" />
          Cadastrar Nova Porta / Peça
        </button>
      </div>

      {/* Filtros e Busca */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4">
        <div className="relative min-w-[220px] flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, SKU ou categoria..."
            className="w-full rounded-lg border border-stone-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-amber-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-stone-100 p-1">
          {[
            { key: 'ALL', label: `Todos (${products.length})` },
            { key: 'ACTIVE', label: `Ativos (${products.filter((p) => p.isActive).length})` },
            { key: 'HIDDEN', label: `Ocultos (${products.filter((p) => !p.isActive).length})` },
            {
              key: 'LOW_STOCK',
              label: `Estoque Baixo (${
                products.filter((p) => p.stockQuantity <= p.minStockAlert).length
              })`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key as typeof statusFilter)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === tab.key
                  ? 'bg-white font-semibold text-neutral-950 shadow-xs'
                  : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabela Responsiva */}
      <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 bg-[#FAFAFA] text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                <th className="py-3 pl-4 pr-3">Produto</th>
                <th className="py-3 px-3">SKU</th>
                <th className="py-3 px-3">Categoria</th>
                <th className="py-3 px-3 text-right">Preço</th>
                <th className="py-3 px-3 text-right">Estoque</th>
                <th className="py-3 px-3 text-center">No Site</th>
                <th className="py-3 pl-3 pr-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-neutral-500">
                    Nenhum produto encontrado com os filtros atuais.
                  </td>
                </tr>
              ) : (
                filtered.map((prod) => {
                  const isZero = prod.stockQuantity === 0;
                  const isLow = prod.stockQuantity <= prod.minStockAlert;
                  const displayPrice = prod.promotionalPrice ?? prod.basePrice;

                  return (
                    <tr key={prod.id} className="transition-colors hover:bg-stone-50/80">
                      <td className="py-3 pl-4 pr-3">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-stone-100">
                            <ResilientImage
                              src={prod.images[0]}
                              alt={prod.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <p className="truncate font-semibold text-neutral-950">{prod.name}</p>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-neutral-500">
                              {prod.featured && (
                                <span className="inline-flex items-center gap-0.5 font-medium text-amber-700">
                                  <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                  Destaque
                                </span>
                              )}
                              {prod.promoBadge && (
                                <span className="font-medium text-emerald-700">
                                  · {prod.promoBadge}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-neutral-600 whitespace-nowrap">
                        {prod.sku}
                      </td>
                      <td className="py-3 px-3 text-neutral-700 whitespace-nowrap">
                        {CATEGORY_LABELS[prod.category]}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-neutral-950 whitespace-nowrap">
                        {prod.priceOnRequest ? (
                          <span className="text-amber-700">Sob Consulta</span>
                        ) : (
                          formatBRL(displayPrice)
                        )}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 font-mono font-bold tabular-nums ${
                            isZero
                              ? 'text-red-700'
                              : isLow
                              ? 'text-amber-700'
                              : 'text-neutral-900'
                          }`}
                        >
                          {isLow && <AlertTriangle className="h-3.5 w-3.5" />}
                          {prod.stockQuantity} un.
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleProductActive(prod.id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                            prod.isActive
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                              : 'border-stone-300 bg-stone-100 text-neutral-600 hover:bg-stone-200'
                          }`}
                        >
                          {prod.isActive ? (
                            <>
                              <Eye className="h-3.5 w-3.5" /> Ativo
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3.5 w-3.5" /> Oculto
                            </>
                          )}
                        </button>
                      </td>
                      <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setCreatingNew(false);
                              setEditingProduct(prod);
                            }}
                            aria-label={`Editar ${prod.name}`}
                            className="rounded-lg border border-stone-200 p-1.5 text-neutral-700 hover:border-amber-600 hover:text-amber-700"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(prod.id)}
                            aria-label={`Excluir ${prod.name}`}
                            className="rounded-lg border border-stone-200 p-1.5 text-neutral-500 hover:border-red-300 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {(creatingNew || editingProduct) && (
        <ProductFormModal
          initialProduct={editingProduct}
          onSave={saveProduct}
          onClose={() => {
            setCreatingNew(false);
            setEditingProduct(null);
          }}
        />
      )}
    </div>
  );
}
