import { useState } from 'react';
import { Check, Plus, Tag, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { PromoCampaign } from '../../types/admin';

const PRESET_BADGES = [
  'Instalação Grátis',
  'Pronta Entrega',
  'Queima de Estoque',
  'Combo Porta + Fechadura Digital',
];

export function AdminPromotionsSection() {
  const { products, promotions, savePromotion, deletePromotion, togglePromoOnProduct } =
    useStore();

  const [badgeText, setBadgeText] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [highlightColor, setHighlightColor] = useState<PromoCampaign['highlightColor']>('amber');

  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!badgeText.trim() || !title.trim()) return;
    savePromotion({
      id: `promo-${Date.now()}`,
      badgeText: badgeText.trim(),
      title: title.trim(),
      description: description.trim() || 'Selo promocional exibido nos cards da vitrine pública.',
      active: true,
      highlightColor,
      productIds: [],
    });
    setBadgeText('');
    setTitle('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-neutral-950">
          Promoções, Selos & Combos
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Crie selos de destaque (como &ldquo;Instalação Grátis&rdquo; ou &ldquo;Combo Porta +
          Fechadura Digital&rdquo;) e aplique aos produtos da vitrine com 1 clique.
        </p>
      </div>

      {/* Formulário para Criar Nova Promoção / Selo */}
      <form
        onSubmit={handleCreatePromo}
        className="space-y-4 rounded-xl border border-stone-200 bg-white p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-neutral-950">
            Criar Novo Selo / Campanha Promocional
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_BADGES.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setBadgeText(preset);
                  if (!title) setTitle(`Campanha ${preset}`);
                }}
                className="rounded-md border border-stone-200 bg-[#FAFAFA] px-2.5 py-1 text-[11px] font-medium text-neutral-700 hover:border-amber-600"
              >
                + {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Texto do Selo no Card *
            </label>
            <input
              type="text"
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              placeholder="Ex: Instalação Grátis"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Nome da Campanha *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Promoção Semana das Portas"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-neutral-700">Cor do Selo</label>
            <select
              value={highlightColor}
              onChange={(e) =>
                setHighlightColor(e.target.value as PromoCampaign['highlightColor'])
              }
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-amber-600"
            >
              <option value="amber">Dourado</option>
              <option value="emerald">Verde</option>
              <option value="neutral">Preto Fosco</option>
              <option value="red">Vermelho (Queima)</option>
            </select>
          </div>
          <div className="flex items-end sm:col-span-2">
            <button
              type="submit"
              className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#111111] px-4 py-2 text-xs font-semibold text-amber-400 hover:bg-neutral-800"
            >
              <Plus className="h-4 w-4" /> Criar
            </button>
          </div>
        </div>
      </form>

      {/* Lista de Campanhas e Seleção de Produtos */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {promotions.map((promo) => (
          <div key={promo.id} className="rounded-xl border border-stone-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-3.5">
              <div>
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-amber-600" />
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                    {promo.badgeText}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-base font-semibold text-neutral-950">
                  {promo.title}
                </h3>
                <p className="mt-0.5 text-xs text-neutral-500">{promo.description}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => savePromotion({ ...promo, active: !promo.active })}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                    promo.active
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-stone-300 bg-stone-100 text-neutral-600'
                  }`}
                >
                  {promo.active ? 'Ativa' : 'Pausada'}
                </button>
                <button
                  type="button"
                  onClick={() => deletePromotion(promo.id)}
                  aria-label={`Remover promoção ${promo.title}`}
                  className="rounded-lg border border-stone-200 p-1.5 text-neutral-400 hover:border-red-300 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-3.5">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                Aplicar selo nos produtos ({promo.productIds.length} selecionados):
              </p>
              <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
                {products.map((prod) => {
                  const assigned = promo.productIds.includes(prod.id);
                  return (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => togglePromoOnProduct(promo.id, prod.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        assigned
                          ? 'border-amber-500 bg-amber-50/70 font-semibold text-neutral-950'
                          : 'border-stone-200 bg-[#FAFAFA] text-neutral-700 hover:border-stone-400'
                      }`}
                    >
                      <span className="truncate">
                        <span className="font-mono text-[10px] text-neutral-500">{prod.sku}</span>{' '}
                        {prod.name}
                      </span>
                      {assigned && <Check className="h-4 w-4 shrink-0 text-amber-700" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
