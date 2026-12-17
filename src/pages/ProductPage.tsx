import { ChevronRight } from 'lucide-react';
import { ProductCard } from '../components/catalog/ProductCard';
import { DoorConfigurator } from '../components/pdp/DoorConfigurator';
import { useRouter } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';

export function ProductPage({ slug }: { slug: string }) {
  const { navigate, resolveHref } = useRouter();
  const { products, activeProducts } = useStore();
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-neutral-950">
          Item não encontrado
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          O modelo ou componente solicitado não foi localizado no catálogo.
        </p>
        <button
          type="button"
          onClick={() => navigate('/catalogo')}
          className="mt-6 rounded-lg bg-neutral-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
        >
          Voltar ao Catálogo
        </button>
      </main>
    );
  }

  const relatedProducts = activeProducts.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-neutral-900">
      <div className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3.5 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-neutral-500"
          >
            <a
              href={resolveHref('/')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="hover:text-neutral-950"
            >
              Início
            </a>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
            <a
              href={resolveHref('/catalogo')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/catalogo');
              }}
              className="hover:text-neutral-950"
            >
              Catálogo
            </a>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate font-medium text-neutral-950">{product.name}</span>
          </nav>
        </div>
      </div>

      <DoorConfigurator key={product.id} product={product} />

      <section className="border-t border-stone-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-xl font-semibold text-neutral-950">
            Outros Produtos & Componentes para sua Lista
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
