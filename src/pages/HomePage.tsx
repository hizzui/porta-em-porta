import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Ruler,
  ShieldCheck,
} from 'lucide-react';
import { ProductCard } from '../components/catalog/ProductCard';
import { GoogleReviewsAndLocationSection } from '../components/contato/GoogleReviewsAndLocationSection';
import { ProductConfigModal } from '../components/pdp/ProductConfigModal';
import { ResilientImage } from '../components/ui/ResilientImage';
import { useRouter } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';
import { SHOWCASE_FILTERS } from '../data/products';
import { STORE_CONFIG } from '../data/storeConfig';
import { Product, ShowcaseFilterKey } from '../types/product';

export function HomePage() {
  const { navigate } = useRouter();
  const { activeProducts, settings } = useStore();
  const [activeFilter, setActiveFilter] = useState<ShowcaseFilterKey>('ALL');
  const [modalProduct, setModalProduct] = useState<Product | null>(null);

  const visibleProducts = useMemo(() => {
    if (activeFilter === 'ALL') return activeProducts;
    return activeProducts.filter((p) => p.filterTags.includes(activeFilter));
  }, [activeFilter, activeProducts]);

  const handlePillarClick = (filterKey: ShowcaseFilterKey) => {
    setActiveFilter(filterKey);
    const el = document.getElementById('vitrine-catalogo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-neutral-900">
      {/* 1. HERO SECTION: Identidade Dark Charcoal #111111 + Dourado/Madeira + 2 Botões WhatsApp */}
      <section className="border-b border-neutral-800 bg-[#111111] text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-stretch lg:py-16 lg:px-8">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>{STORE_CONFIG.sloganSecondary}</span>
            </p>

            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl lg:leading-[1.08] text-balance">
              {STORE_CONFIG.sloganPrimary}{' '}
              <span className="text-amber-400">Portas, Fechaduras Digitais e Ferragens.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-neutral-300 sm:text-lg">
              Monte seu orçamento no catálogo — de <strong>kits de portas montadas</strong> a{' '}
              <strong>peças avulsas e instalação de fechadura</strong> — e finalize tudo diretamente
              com nossos especialistas pelo WhatsApp.
            </p>

            {/* 5 Pilares Clicáveis da Loja */}
            <div
              aria-label="Especialidades PORTA EM PORTA"
              className="mt-6 flex flex-wrap items-center gap-2"
            >
              {STORE_CONFIG.pillars.map((pillar) => (
                <button
                  key={pillar.label}
                  type="button"
                  onClick={() => handlePillarClick(pillar.filterKey)}
                  className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-200 transition-colors hover:border-amber-500 hover:text-amber-400 whitespace-nowrap"
                >
                  {pillar.label}
                </button>
              ))}
            </div>

            {/* 2 Botões Principais de WhatsApp lado a lado */}
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {settings.attendants.map((att) => (
                <a
                  key={att.id}
                  href={`https://wa.me/${att.rawPhone}?text=${encodeURIComponent(
                    `Olá! Vim pelo site ${STORE_CONFIG.brandName} e quero fazer meu projeto conosco!`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-13 items-center justify-center gap-2.5 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap"
                >
                  <MessageCircle className="h-5 w-5 shrink-0" />
                  <span>WhatsApp {att.formattedPhone}</span>
                </a>
              ))}
            </div>

            {/* Botão Secundário: Montar Orçamento no Catálogo */}
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => handlePillarClick('ALL')}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-amber-500/50 bg-amber-500/10 px-5 py-2.5 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-500/20 whitespace-nowrap"
              >
                <span>Montar Orçamento no Catálogo</span>
                <ArrowDown className="h-4 w-4" />
              </button>

              <span className="inline-flex items-center gap-1.5 text-xs text-neutral-400">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Sem pagamento online · Fechamento direto c/ consultor
              </span>
            </div>
          </div>

          {/* Imagem Destaque Arquitetônica */}
          <div className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 p-3">
              <div className="aspect-4/3 overflow-hidden rounded-xl bg-neutral-800 lg:h-full">
                <ResilientImage
                  src={settings.heroCardImage}
                  alt="Porta arquitetônica instalada pela PORTA EM PORTA"
                  fallbackTitle="PORTA EM PORTA"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-4 px-1">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                    {settings.heroCardKicker}
                  </p>
                  <p className="truncate text-sm font-semibold text-white">
                    {settings.heroCardTitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/catalogo')}
                  className="shrink-0 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-neutral-950 hover:bg-amber-400 whitespace-nowrap"
                >
                  Ver Tudo →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. VITRINE INTERATIVA & FILTROS RÁPIDOS */}
      <section id="vitrine-catalogo" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Catálogo WhatsApp-First
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
              Escolha seus Kits, Fechaduras ou Peças Avulsas
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Configure as medidas ou adicione itens à sua Lista de Orçamento e envie para o nosso
              WhatsApp em 1 clique.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/catalogo')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:underline whitespace-nowrap"
          >
            Abrir Catálogo Completo <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Barra de Filtros Rápidos */}
        <div
          role="tablist"
          aria-label="Filtros rápidos do catálogo"
          className="mt-6 flex flex-wrap gap-2"
        >
          {SHOWCASE_FILTERS.map((f) => {
            const active = activeFilter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFilter(f.key)}
                className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'border-neutral-950 bg-neutral-950 text-amber-400'
                    : 'border-stone-300 bg-white text-neutral-700 hover:border-amber-600 hover:text-neutral-950'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Grade de Produtos */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onConfigureClick={(prod) => setModalProduct(prod)}
            />
          ))}
        </div>
      </section>

      {/* 3. GUIA RÁPIDO DE MEDIÇÃO + ATENDIMENTO */}
      <section id="guia-medicao" className="border-t border-stone-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-neutral-800 bg-[#111111] p-6 text-white sm:p-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
                  <Ruler className="h-4 w-4" />
                  <span>Guia Rápido de Medição</span>
                </p>
                <h2 className="mt-3 font-display text-2xl font-semibold sm:text-3xl text-balance">
                  Ficou em dúvida na medida do vão? Nossa equipe confere com você.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                  Antes de fechar o pedido pelo WhatsApp, conferimos largura, altura, espessura da
                  parede e lado de abertura para garantir instalação perfeita.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
                <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                    01. Largura
                  </p>
                  <p className="mt-1.5 text-sm font-semibold">Folha + 6 a 8 cm</p>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                    Porta de <strong className="text-neutral-200">80 cm</strong> pede vão entre{' '}
                    <strong className="text-neutral-200">86 e 88 cm</strong>.
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                    02. Altura
                  </p>
                  <p className="mt-1.5 text-sm font-semibold">Folha + 5 cm</p>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                    Folha padrão <strong className="text-neutral-200">210 cm</strong> pede vão de{' '}
                    <strong className="text-neutral-200">215 cm</strong> do piso acabado.
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                    03. Parede
                  </p>
                  <p className="mt-1.5 text-sm font-semibold">Espessura c/ Reboco</p>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                    Informe se sua parede tem 11, 14 ou 18 cm para enviarmos o batente ideal.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. AVALIAÇÕES DO GOOGLE + MAPA DE LOCALIZAÇÃO EM MANAUS */}
      <GoogleReviewsAndLocationSection />

      {/* Modal Interativo de Configuração Rápida */}
      <ProductConfigModal product={modalProduct} onClose={() => setModalProduct(null)} />
    </main>
  );
}
