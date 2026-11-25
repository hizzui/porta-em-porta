import { WhatsAppAttendant } from '../data/storeConfig';
import { Product } from './product';

export type QuoteStatus =
  | 'NOVO'
  | 'AGUARDANDO_MEDICAO'
  | 'NEGOCIANDO'
  | 'VENDA_FECHADA'
  | 'CANCELADO';

export const QUOTE_STATUS_META: Record<
  QuoteStatus,
  { label: string; colorClass: string; dotClass: string }
> = {
  NOVO: {
    label: 'Novo Orçamento',
    colorClass: 'bg-amber-500/15 text-amber-700 border-amber-500/30',
    dotClass: 'bg-amber-500',
  },
  AGUARDANDO_MEDICAO: {
    label: 'Aguardando Medição/Visita',
    colorClass: 'bg-sky-500/15 text-sky-700 border-sky-500/30',
    dotClass: 'bg-sky-500',
  },
  NEGOCIANDO: {
    label: 'Negociando',
    colorClass: 'bg-violet-500/15 text-violet-700 border-violet-500/30',
    dotClass: 'bg-violet-500',
  },
  VENDA_FECHADA: {
    label: 'Venda Fechada',
    colorClass: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
    dotClass: 'bg-emerald-500',
  },
  CANCELADO: {
    label: 'Cancelado',
    colorClass: 'bg-red-500/15 text-red-700 border-red-500/30',
    dotClass: 'bg-red-500',
  },
};

export interface AdminProduct extends Product {
  isActive: boolean;
  featured: boolean;
  stockQuantity: number;
  minStockAlert: number;
  installmentPrice?: number;
  promoBadge?: string;
  materialLabel?: string;
  measuresList?: string[];
  openingSides?: string[];
  finishesList?: string[];
  kitComposition?: string[];
  quoteCount: number;
}

export interface AdminQuoteLineItem {
  productId?: string;
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  priceOnRequest?: boolean;
  measure?: string;
  openingSide?: string;
  specsSummary?: string;
}

export interface AdminQuote {
  id: string;
  code: string;
  createdAt: string; // ISO string
  source: 'SITE' | 'BALCAO';
  status: QuoteStatus;
  customerName: string;
  customerPhone: string;
  customerNeighborhood: string;
  attendantPhone: string;
  items: AdminQuoteLineItem[];
  technicalNotes: string;
  discount: number;
  deliveryFee: number;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  type: 'ENTRADA' | 'SAIDA';
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;
  createdAt: string;
}

export type IncomingDeliveryStatus =
  | 'AGENDADO'
  | 'EM_TRANSITO'
  | 'RECEBIDO'
  | 'CANCELADO';

export const INCOMING_DELIVERY_STATUS_META: Record<
  IncomingDeliveryStatus,
  { label: string; badgeClass: string }
> = {
  AGENDADO: {
    label: 'Pedido Agendado',
    badgeClass: 'bg-amber-500/15 text-amber-800 border-amber-500/30',
  },
  EM_TRANSITO: {
    label: 'Em Trânsito',
    badgeClass: 'bg-sky-500/15 text-sky-800 border-sky-500/30',
  },
  RECEBIDO: {
    label: 'Recebido no Estoque',
    badgeClass: 'bg-emerald-500/15 text-emerald-800 border-emerald-500/30',
  },
  CANCELADO: {
    label: 'Cancelado',
    badgeClass: 'bg-neutral-200 text-neutral-600 border-neutral-300',
  },
};

export interface IncomingDelivery {
  id: string;
  code: string;
  productId: string;
  productName: string;
  productSku: string;
  supplierName: string;
  invoiceOrOrderRef: string;
  expectedQuantity: number;
  receivedQuantity: number;
  expectedDate: string; // YYYY-MM-DD
  receivedAt?: string; // ISO string
  status: IncomingDeliveryStatus;
  notes: string;
  createdAt: string;
}

export interface PromoCampaign {
  id: string;
  badgeText: string;
  title: string;
  description: string;
  active: boolean;
  highlightColor: 'amber' | 'emerald' | 'neutral' | 'red';
  productIds: string[];
}

export interface StoreSettings {
  attendants: [WhatsAppAttendant, WhatsAppAttendant];
  primaryAttendantIndex: 0 | 1;
  alternateDistribution: boolean;
  topBarNotice: string;
  heroCardKicker: string;
  heroCardTitle: string;
  heroCardImage: string;
  hoursWeek: string;
  hoursSaturday: string;
  cnpj: string;
  physicalAddress: string;
  instagramHandle: string;
  instagramUrl: string;
  email: string;
  warrantyTerms: string;
  paymentTerms: string;
  googleBusinessUrl?: string;
  googleRatingScore?: string;
  googleReviewsCount?: number;
  adminEmail: string;
  adminPassword: string;
}

export type AdminSectionId =
  | 'dashboard'
  | 'catalog'
  | 'quotes'
  | 'stock'
  | 'promotions'
  | 'settings';
