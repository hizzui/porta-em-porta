import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ComponentVariant, KitConfiguration, Product, QuoteItem } from '../types/product';
import { LOCK_INSTALLATION_SERVICE_ESTIMATE } from '../utils/whatsapp';

interface QuoteContextValue {
  items: QuoteItem[];
  isOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addKitToQuote: (
    product: Product,
    config: KitConfiguration,
    estimatedUnitPrice: number,
    quantity?: number
  ) => void;
  addComponentToQuote: (
    product: Product,
    variant: ComponentVariant,
    quantity?: number
  ) => void;
  updateQuantity: (quoteItemId: string, delta: number) => void;
  removeItem: (quoteItemId: string) => void;
  clearQuoteList: () => void;
  getTotalEstimated: () => number;
  getTotalItems: () => number;
  hasPriceOnRequestItem: () => boolean;
}

const STORAGE_KEY = 'porta-em-porta-orcamento-v1';

const QuoteContext = createContext<QuoteContextValue | null>(null);

export function QuoteProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<QuoteItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const openDrawer = useCallback(() => setIsOpen(true), []);
  const closeDrawer = useCallback(() => setIsOpen(false), []);

  const addKitToQuote = useCallback(
    (product: Product, config: KitConfiguration, estimatedUnitPrice: number, quantity = 1) => {
      const configHash = [
        product.id,
        config.dimension.id,
        config.openingDirection,
        config.finish.id,
        config.frameOption.id,
        config.trimOption.id,
        config.hardwareOption.id,
        config.includeLockInstallation ? 'inst' : 'noinst',
      ].join('|');

      const finalUnit = product.priceOnRequest
        ? 0
        : estimatedUnitPrice +
          (config.includeLockInstallation ? LOCK_INSTALLATION_SERVICE_ESTIMATE : 0);

      setItems((prev) => {
        const existing = prev.find((i) => i.quoteItemId === configHash);
        if (existing) {
          return prev.map((i) =>
            i.quoteItemId === configHash ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        return [
          ...prev,
          {
            quoteItemId: configHash,
            product,
            quantity,
            estimatedUnitPrice: finalUnit,
            kitConfiguration: config,
          },
        ];
      });
      setIsOpen(true);
    },
    []
  );

  const addComponentToQuote = useCallback(
    (product: Product, variant: ComponentVariant, quantity = 1) => {
      const itemHash = `${product.id}|${variant.id}`;
      setItems((prev) => {
        const existing = prev.find((i) => i.quoteItemId === itemHash);
        if (existing) {
          return prev.map((i) =>
            i.quoteItemId === itemHash ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        return [
          ...prev,
          {
            quoteItemId: itemHash,
            product,
            quantity,
            estimatedUnitPrice: variant.price,
            selectedVariant: variant,
          },
        ];
      });
      setIsOpen(true);
    },
    []
  );

  const updateQuantity = useCallback((quoteItemId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.quoteItemId === quoteItemId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((quoteItemId: string) => {
    setItems((prev) => prev.filter((i) => i.quoteItemId !== quoteItemId));
  }, []);

  const clearQuoteList = useCallback(() => setItems([]), []);

  const getTotalEstimated = useCallback(
    () => items.reduce((acc, item) => acc + item.estimatedUnitPrice * item.quantity, 0),
    [items]
  );

  const getTotalItems = useCallback(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items]
  );

  const hasPriceOnRequestItem = useCallback(
    () => items.some((item) => item.product.priceOnRequest),
    [items]
  );

  return (
    <QuoteContext.Provider
      value={{
        items,
        isOpen,
        openDrawer,
        closeDrawer,
        addKitToQuote,
        addComponentToQuote,
        updateQuantity,
        removeItem,
        clearQuoteList,
        getTotalEstimated,
        getTotalItems,
        hasPriceOnRequestItem,
      }}
    >
      {children}
    </QuoteContext.Provider>
  );
}

export function useQuote(): QuoteContextValue {
  const ctx = useContext(QuoteContext);
  if (!ctx) {
    throw new Error('useQuote must be used within QuoteProvider');
  }
  return ctx;
}
