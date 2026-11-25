import { X } from 'lucide-react';
import { Product } from '../../types/product';
import { DoorConfigurator } from './DoorConfigurator';

interface ProductConfigModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductConfigModal({ product, onClose }: ProductConfigModalProps) {
  if (!product) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Configurar ${product.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-6"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#FAFAFA] shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-800 bg-[#111111] px-5 py-3.5 text-white">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
              PORTA EM PORTA · Configurador Rápido
            </p>
            <p className="truncate text-sm font-semibold">{product.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar configurador"
            className="rounded-lg p-1.5 text-neutral-300 hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <DoorConfigurator
            key={product.id}
            product={product}
            compactModal
            onAddedToQuote={onClose}
          />
        </div>
      </div>
    </div>
  );
}
