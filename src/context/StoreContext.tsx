import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { HERO_DOOR_IMAGE, PRODUCTS_MOCK } from '../data/products';
import { STORE_CONFIG } from '../data/storeConfig';
import { supabase } from '../lib/supabase';
import {
  AdminProduct,
  AdminQuote,
  AdminQuoteLineItem,
  IncomingDelivery,
  IncomingDeliveryStatus,
  PromoCampaign,
  QuoteStatus,
  StockMovement,
  StoreSettings,
} from '../types/admin';

const KEYS = {
  PRODUCTS: 'pep_admin_products_v1',
  QUOTES: 'pep_admin_quotes_v1',
  STOCK: 'pep_admin_stock_v1',
  DELIVERIES: 'pep_admin_deliveries_v1',
  PROMOS: 'pep_admin_promos_v1',
  SETTINGS: 'pep_admin_settings_v1',
  AUTH: 'pep_admin_auth_v1',
  TOUR_DISMISSED: 'pep_admin_tour_dismissed_v1',
  ROUND_ROBIN: 'pep_whatsapp_rr_v1',
};

export function buildInitialProducts(): AdminProduct[] {
  const stockSeeds: Record<
    string,
    { qty: number; min: number; quotes: number; promo?: string; featured?: boolean }
  > = {
    'prod-pivot-freijo-01': {
      qty: 4,
      min: 3,
      quotes: 28,
      promo: 'Combo Porta + Fechadura Digital',
      featured: true,
    },
    'prod-kit-correr-02': { qty: 7, min: 4, quotes: 22, promo: 'Pronta Entrega', featured: true },
    'prod-kit-tauari-03': { qty: 18, min: 6, quotes: 35, promo: 'Pronta Entrega', featured: true },
    'prod-fechadura-digital-04': {
      qty: 2,
      min: 5,
      quotes: 41,
      promo: 'Instalação Grátis',
      featured: true,
    },
    'prod-puxador-tubular-05': { qty: 14, min: 5, quotes: 19, featured: true },
    'prod-servico-instalacao-06': { qty: 99, min: 1, quotes: 26, featured: true },
    'prod-pivot-projeto-07': { qty: 5, min: 2, quotes: 16, featured: false },
    'prod-folha-avulsa-08': { qty: 3, min: 5, quotes: 14, promo: 'Queima de Estoque' },
    'prod-batente-avulso-09': { qty: 0, min: 4, quotes: 11 },
    'prod-fechadura-rolete-10': { qty: 21, min: 6, quotes: 17 },
  };

  return PRODUCTS_MOCK.map((p) => {
    const seed = stockSeeds[p.id] ?? { qty: 10, min: 3, quotes: 5 };
    return {
      ...p,
      isActive: true,
      featured: seed.featured ?? true,
      stockQuantity: seed.qty,
      minStockAlert: seed.min,
      installmentPrice: p.priceOnRequest
        ? undefined
        : Number(((p.promotionalPrice ?? p.basePrice) * 1.05).toFixed(2)),
      promoBadge: seed.promo,
      materialLabel:
        p.material === 'MADEIRA'
          ? p.category === 'PORTA_PIVOTANTE'
            ? 'Madeira Maciça'
            : 'Madeira Semi-oca'
          : p.material === 'ACO_INOX'
          ? 'Aço/Inox'
          : p.material === 'ALUMINIO'
          ? 'Alumínio'
          : p.material === 'DIGITAL'
          ? 'Aço/Inox'
          : 'Madeira Semi-oca',
      measuresList: p.availableWidthsCm.map((w) => (w >= 100 ? `${w}x210cm` : `${w}x210cm`)),
      openingSides: p.saleMode === 'KIT' ? ['Direita', 'Esquerda'] : ['Ambidestro / Não se aplica'],
      finishesList:
        p.kitSchema?.finishes.map((f) => f.label) ?? ['Preto Fosco', 'Inox Escovado'],
      kitComposition:
        p.saleMode === 'KIT'
          ? ['Folha da Porta', 'Batente/Marco', 'Guarnição/Alizar', 'Dobradiças', 'Fechadura']
          : [],
      quoteCount: seed.quotes,
    };
  });
}

export function buildInitialQuotes(): AdminQuote[] {
  const now = Date.now();
  const day = 86_400_000;
  return [
    {
      id: 'qt-1001',
      code: 'ORC-2401',
      createdAt: new Date(now - 2 * 3600 * 1000).toISOString(),
      source: 'SITE',
      status: 'NOVO',
      customerName: 'Ricardo Mendes',
      customerPhone: '(92) 98124-7780',
      customerNeighborhood: 'Adrianópolis — Manaus',
      attendantPhone: STORE_CONFIG.attendants[0].formattedPhone,
      items: [
        {
          productId: 'prod-pivot-freijo-01',
          sku: 'PEP-PIV-120',
          name: 'Porta Pivotante Maciça Ripada Madeira Freijó',
          quantity: 1,
          unitPrice: 5470,
          measure: '120 × 220 cm',
          openingSide: 'Pivô à Direita',
          specsSummary: 'Batente 15 cm · Guarnição 10 cm · Fechadura Digital + Puxador 80 cm',
        },
      ],
      technicalNotes: 'Hall de entrada coberto. Cliente pediu visita para conferir vão antes de produzir.',
      discount: 200,
      deliveryFee: 180,
    },
    {
      id: 'qt-1002',
      code: 'ORC-2402',
      createdAt: new Date(now - 5 * 3600 * 1000).toISOString(),
      source: 'SITE',
      status: 'AGUARDANDO_MEDICAO',
      customerName: 'Arq. Fernanda Costa',
      customerPhone: '(92) 99210-3341',
      customerNeighborhood: 'Ponta Negra — Manaus',
      attendantPhone: STORE_CONFIG.attendants[1].formattedPhone,
      items: [
        {
          productId: 'prod-kit-tauari-03',
          sku: 'PEP-KIT-210',
          name: 'Kit Porta Pronta Madeira Tauari Interna & Entrada',
          quantity: 4,
          unitPrice: 1434.9,
          measure: '80 × 210 cm',
          openingSide: 'Direita (Abre p/ Dentro)',
          specsSummary: 'Laca Branca UV · Batente 14 cm · Guarnição 2 lados · Inox',
        },
        {
          productId: 'prod-fechadura-digital-04',
          sku: 'PEP-DIG-700',
          name: 'Fechadura Digital Biométrica c/ Senha, Tag & App Wi-Fi',
          quantity: 1,
          unitPrice: 1079,
          measure: 'Padrão',
          openingSide: 'Ambidestro',
          specsSummary: 'Modelo Embutir + Instalação Profissional Inclusa',
        },
      ],
      technicalNotes: 'Parede em drywall em 2 quartos. Confirmar batente regulável de 12cm.',
      discount: 350,
      deliveryFee: 0,
    },
    {
      id: 'qt-1003',
      code: 'ORC-2403',
      createdAt: new Date(now - 1 * day).toISOString(),
      source: 'BALCAO',
      status: 'NEGOCIANDO',
      customerName: 'Carlos Eduardo Lima',
      customerPhone: '(92) 99345-8812',
      customerNeighborhood: 'Parque 10 — Manaus',
      attendantPhone: STORE_CONFIG.attendants[0].formattedPhone,
      items: [
        {
          productId: 'prod-kit-correr-02',
          sku: 'PEP-COR-090',
          name: 'Kit Porta de Correr Madeira Tauari c/ Trilho Aparente',
          quantity: 2,
          unitPrice: 2260,
          measure: '80 × 210 cm',
          openingSide: 'Direita',
          specsSummary: 'Tauari Natural + Trilho Preto · Puxador Tubular + Bico de Papagaio',
        },
      ],
      technicalNotes: 'Solicitou parcelamento em 6x no cartão ou 5% de desconto no PIX.',
      discount: 150,
      deliveryFee: 120,
    },
    {
      id: 'qt-1004',
      code: 'ORC-2398',
      createdAt: new Date(now - 3 * day).toISOString(),
      source: 'SITE',
      status: 'VENDA_FECHADA',
      customerName: 'Juliana Siqueira',
      customerPhone: '(92) 98412-0091',
      customerNeighborhood: 'Vieiralves — Manaus',
      attendantPhone: STORE_CONFIG.attendants[1].formattedPhone,
      items: [
        {
          productId: 'prod-fechadura-digital-04',
          sku: 'PEP-DIG-700',
          name: 'Fechadura Digital Biométrica c/ Senha, Tag & App Wi-Fi',
          quantity: 2,
          unitPrice: 799,
          measure: 'Padrão',
          openingSide: 'Ambidestro',
          specsSummary: 'Modelo Embutir c/ Maçaneta (Preto Fosco)',
        },
        {
          productId: 'prod-servico-instalacao-06',
          sku: 'PEP-SRV-INST',
          name: 'Serviço Especializado: Instalação de Fechadura Digital ou Mecânica',
          quantity: 2,
          unitPrice: 280,
          measure: 'Local',
          openingSide: 'N/A',
          specsSummary: 'Instalação agendada para sexta-feira manhã',
        },
      ],
      technicalNotes: 'Pago via PIX. Instalação concluída com assinatura da cliente.',
      discount: 100,
      deliveryFee: 0,
    },
  ];
}

export function buildInitialStockLog(): StockMovement[] {
  const now = Date.now();
  return [
    {
      id: 'mov-1',
      productId: 'prod-fechadura-digital-04',
      productName: 'Fechadura Digital Biométrica c/ Senha, Tag & App Wi-Fi',
      productSku: 'PEP-DIG-700',
      type: 'SAIDA',
      quantity: 2,
      previousStock: 4,
      newStock: 2,
      reason: 'Venda Fechada #ORC-2398 (Juliana Siqueira)',
      createdAt: new Date(now - 3600 * 1000 * 6).toISOString(),
    },
    {
      id: 'mov-2',
      productId: 'prod-kit-tauari-03',
      productName: 'Kit Porta Pronta Madeira Tauari Interna & Entrada',
      productSku: 'PEP-KIT-210',
      type: 'ENTRADA',
      quantity: 10,
      previousStock: 8,
      newStock: 18,
      reason: 'Recebimento NF-4412 (Fábrica Madeiras Sul)',
      createdAt: new Date(now - 86_400_000).toISOString(),
    },
    {
      id: 'mov-3',
      productId: 'prod-batente-avulso-09',
      productName: 'Jogo de Batente (Caixonete) Regulável Avulso c/ Borracha',
      productSku: 'PEP-BAT-14',
      type: 'SAIDA',
      quantity: 3,
      previousStock: 3,
      newStock: 0,
      reason: 'Retirada Balcão — Obra Condomínio Alphaville',
      createdAt: new Date(now - 2 * 86_400_000).toISOString(),
    },
  ];
}

function offsetDateIso(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function buildInitialIncomingDeliveries(): IncomingDelivery[] {
  const now = Date.now();
  return [
    {
      id: 'del-101',
      code: 'REC-301',
      productId: 'prod-fechadura-digital-04',
      productName: 'Fechadura Digital Biométrica c/ Senha, Tag & App Wi-Fi',
      productSku: 'PEP-DIG-700',
      supplierName: 'TechLock Distribuidora Oficial',
      invoiceOrOrderRef: 'PED-8842',
      expectedQuantity: 12,
      receivedQuantity: 0,
      expectedDate: offsetDateIso(1),
      status: 'EM_TRANSITO',
      notes: 'Carga despachada via transportadora aérea — conferir modelos de embutir e sobrepor.',
      createdAt: new Date(now - 2 * 86_400_000).toISOString(),
    },
    {
      id: 'del-102',
      code: 'REC-302',
      productId: 'prod-batente-avulso-09',
      productName: 'Jogo de Batente (Caixonete) Regulável Avulso c/ Borracha',
      productSku: 'PEP-BAT-14',
      supplierName: 'Fábrica Madeiras Sul',
      invoiceOrOrderRef: 'NF-4510',
      expectedQuantity: 15,
      receivedQuantity: 0,
      expectedDate: offsetDateIso(3),
      status: 'EM_TRANSITO',
      notes: 'Reposição urgente (item zerado no depósito). 10 un. de 14cm e 5 un. de 18cm.',
      createdAt: new Date(now - 3 * 86_400_000).toISOString(),
    },
    {
      id: 'del-103',
      code: 'REC-303',
      productId: 'prod-folha-avulsa-08',
      productName: 'Folha de Porta Avulsa Lisa / Frisada (Reposição)',
      productSku: 'PEP-FOL-080',
      supplierName: 'Fábrica Madeiras Sul',
      invoiceOrOrderRef: 'PED-8890',
      expectedQuantity: 10,
      receivedQuantity: 0,
      expectedDate: offsetDateIso(6),
      status: 'AGENDADO',
      notes: 'Lote misto de 70cm e 80cm em primer branco e tauari.',
      createdAt: new Date(now - 86_400_000).toISOString(),
    },
    {
      id: 'del-104',
      code: 'REC-304',
      productId: 'prod-pivot-freijo-01',
      productName: 'Porta Pivotante Maciça Ripada Madeira Freijó',
      productSku: 'PEP-PIV-120',
      supplierName: 'Marcenaria Nobre Prime',
      invoiceOrOrderRef: 'PED-8912',
      expectedQuantity: 4,
      receivedQuantity: 0,
      expectedDate: offsetDateIso(10),
      status: 'AGENDADO',
      notes: '2 folhas 100x210cm e 2 folhas 120x220cm com pivô inox 150kg.',
      createdAt: new Date(now - 12 * 3600 * 1000).toISOString(),
    },
    {
      id: 'del-100',
      code: 'REC-300',
      productId: 'prod-kit-tauari-03',
      productName: 'Kit Porta Pronta Madeira Tauari Interna & Entrada',
      productSku: 'PEP-KIT-210',
      supplierName: 'Fábrica Madeiras Sul',
      invoiceOrOrderRef: 'NF-4412',
      expectedQuantity: 10,
      receivedQuantity: 10,
      expectedDate: offsetDateIso(-1),
      receivedAt: new Date(now - 86_400_000).toISOString(),
      status: 'RECEBIDO',
      notes: 'Conferido completo no recebimento e lançado no estoque.',
      createdAt: new Date(now - 7 * 86_400_000).toISOString(),
    },
  ];
}

export function buildInitialPromotions(): PromoCampaign[] {
  return [
    {
      id: 'promo-1',
      badgeText: 'Instalação Grátis',
      title: 'Campanha Fechadura Digital c/ Instalação',
      description: 'Destaque comercial exibido no card da Fechadura Digital Biométrica.',
      active: true,
      highlightColor: 'emerald',
      productIds: ['prod-fechadura-digital-04'],
    },
    {
      id: 'promo-2',
      badgeText: 'Combo Porta + Fechadura Digital',
      title: 'Combo Entrada de Alto Padrão',
      description: 'Condição especial na compra da Porta Pivotante + Fechadura Digital + Puxador.',
      active: true,
      highlightColor: 'amber',
      productIds: ['prod-pivot-freijo-01'],
    },
    {
      id: 'promo-3',
      badgeText: 'Pronta Entrega',
      title: 'Kits com Envio Imediato',
      description: 'Itens disponíveis em estoque para retirada ou entrega rápida.',
      active: true,
      highlightColor: 'neutral',
      productIds: ['prod-kit-correr-02', 'prod-kit-tauari-03'],
    },
    {
      id: 'promo-4',
      badgeText: 'Queima de Estoque',
      title: 'Últimas Unidades em Folhas Avulsas',
      description: 'Desconto especial para fechamento direto no WhatsApp.',
      active: true,
      highlightColor: 'red',
      productIds: ['prod-folha-avulsa-08'],
    },
  ];
}

export function buildInitialSettings(): StoreSettings {
  return {
    attendants: [STORE_CONFIG.attendants[0], STORE_CONFIG.attendants[1]],
    primaryAttendantIndex: 0,
    alternateDistribution: false,
    topBarNotice: STORE_CONFIG.topBarNotice,
    heroCardKicker: 'Projeto & Acabamento',
    heroCardTitle: 'Portas Pivotantes, Correr & Fechaduras Digitais',
    heroCardImage: HERO_DOOR_IMAGE,
    hoursWeek: STORE_CONFIG.hours.week,
    hoursSaturday: STORE_CONFIG.hours.saturday,
    cnpj: '42.819.304/0001-58',
    physicalAddress: 'Av. Djalma Batista, 1840 — Chapada, Manaus - AM',
    instagramHandle: STORE_CONFIG.instagram.handle,
    instagramUrl: STORE_CONFIG.instagram.url,
    email: STORE_CONFIG.email.address,
    warrantyTerms:
      'Garantia de 1 ano contra defeitos de fabricação em ferragens/fechaduras digitais e 90 dias nos serviços de instalação.',
    paymentTerms:
      'Pagamento facilitado via PIX (5% de desconto à vista) ou cartão de crédito em até 10x. Orçamento válido por 7 dias úteis.',
    adminEmail: 'admin@portaemporta.com.br',
    adminPassword: '',
  };
}

// Lookup map for default local bundled product images when DB has empty images array
const DEFAULT_PRODUCT_IMAGES: Record<string, string[]> = Object.fromEntries(
  PRODUCTS_MOCK.map((p) => [p.id, p.images])
);

// DB <-> Domain mappers
function rowToProduct(row: Record<string, unknown>): AdminProduct {
  const id = String(row.id);
  const rawImages = Array.isArray(row.images) ? (row.images as string[]).filter(Boolean) : [];
  const fallbackImgs = DEFAULT_PRODUCT_IMAGES[id] ?? [HERO_DOOR_IMAGE];

  return {
    id,
    slug: String(row.slug ?? ''),
    sku: String(row.sku ?? ''),
    name: String(row.name ?? ''),
    shortDescription: String(row.short_description ?? ''),
    saleMode: (row.sale_mode as AdminProduct['saleMode']) ?? 'KIT',
    filterTags: Array.isArray(row.filter_tags)
      ? (row.filter_tags as AdminProduct['filterTags'])
      : [],
    category: (row.category as AdminProduct['category']) ?? 'KIT_PORTA_MADEIRA',
    material: (row.material as AdminProduct['material']) ?? 'MADEIRA',
    environments: Array.isArray(row.environments)
      ? (row.environments as AdminProduct['environments'])
      : ['INTERNA'],
    availableWidthsCm: Array.isArray(row.available_widths_cm)
      ? (row.available_widths_cm as number[])
      : [80],
    basePrice: Number(row.base_price ?? 0),
    promotionalPrice:
      row.promotional_price !== null && row.promotional_price !== undefined
        ? Number(row.promotional_price)
        : undefined,
    priceOnRequest: Boolean(row.price_on_request),
    images: rawImages.length > 0 ? rawImages : fallbackImgs,
    rating: Number(row.rating ?? 5.0),
    reviewCount: Number(row.review_count ?? 1),
    technicalSpecs:
      row.technical_specs && typeof row.technical_specs === 'object'
        ? (row.technical_specs as Record<string, string>)
        : {},
    kitSchema: (row.kit_schema as AdminProduct['kitSchema']) ?? undefined,
    variants: Array.isArray(row.variants)
      ? (row.variants as AdminProduct['variants'])
      : undefined,
    isActive: row.is_active !== false,
    featured: row.featured !== false,
    stockQuantity: Number(row.stock_quantity ?? 0),
    minStockAlert: Number(row.min_stock_alert ?? 0),
    installmentPrice:
      row.installment_price !== null && row.installment_price !== undefined
        ? Number(row.installment_price)
        : undefined,
    promoBadge: row.promo_badge ? String(row.promo_badge) : undefined,
    materialLabel: row.material_label ? String(row.material_label) : undefined,
    measuresList: Array.isArray(row.measures_list) ? (row.measures_list as string[]) : [],
    openingSides: Array.isArray(row.opening_sides) ? (row.opening_sides as string[]) : [],
    finishesList: Array.isArray(row.finishes_list) ? (row.finishes_list as string[]) : [],
    kitComposition: Array.isArray(row.kit_composition) ? (row.kit_composition as string[]) : [],
    quoteCount: Number(row.quote_count ?? 0),
  };
}

function productToRow(p: AdminProduct) {
  return {
    id: p.id,
    slug: p.slug,
    sku: p.sku,
    name: p.name,
    short_description: p.shortDescription,
    sale_mode: p.saleMode,
    filter_tags: p.filterTags,
    category: p.category,
    material: p.material,
    environments: p.environments,
    available_widths_cm: p.availableWidthsCm,
    base_price: p.basePrice,
    promotional_price: p.promotionalPrice ?? null,
    price_on_request: Boolean(p.priceOnRequest),
    images: p.images,
    rating: p.rating,
    review_count: p.reviewCount,
    technical_specs: p.technicalSpecs,
    kit_schema: p.kitSchema ?? null,
    variants: p.variants ?? null,
    is_active: p.isActive,
    featured: p.featured,
    stock_quantity: p.stockQuantity,
    min_stock_alert: p.minStockAlert,
    installment_price: p.installmentPrice ?? null,
    promo_badge: p.promoBadge ?? null,
    material_label: p.materialLabel ?? null,
    measures_list: p.measuresList ?? [],
    opening_sides: p.openingSides ?? [],
    finishes_list: p.finishesList ?? [],
    kit_composition: p.kitComposition ?? [],
    quote_count: p.quoteCount ?? 0,
    updated_at: new Date().toISOString(),
  };
}

function rowToQuote(row: Record<string, unknown>): AdminQuote {
  return {
    id: String(row.id),
    code: String(row.code ?? ''),
    createdAt: String(row.created_at ?? new Date().toISOString()),
    source: (row.source as AdminQuote['source']) ?? 'SITE',
    status: (row.status as QuoteStatus) ?? 'NOVO',
    customerName: String(row.customer_name ?? 'Cliente via WhatsApp'),
    customerPhone: String(row.customer_phone ?? 'Não informado'),
    customerNeighborhood: String(row.customer_neighborhood ?? 'A confirmar'),
    attendantPhone: String(row.attendant_phone ?? ''),
    items: Array.isArray(row.items) ? (row.items as AdminQuoteLineItem[]) : [],
    technicalNotes: String(row.technical_notes ?? ''),
    discount: Number(row.discount ?? 0),
    deliveryFee: Number(row.delivery_fee ?? 0),
  };
}

function quoteToRow(q: AdminQuote) {
  return {
    id: q.id,
    code: q.code,
    created_at: q.createdAt,
    source: q.source,
    status: q.status,
    customer_name: q.customerName,
    customer_phone: q.customerPhone,
    customer_neighborhood: q.customerNeighborhood,
    attendant_phone: q.attendantPhone,
    items: q.items,
    technical_notes: q.technicalNotes,
    discount: q.discount,
    delivery_fee: q.deliveryFee,
  };
}

function rowToStockMovement(row: Record<string, unknown>): StockMovement {
  return {
    id: String(row.id),
    productId: String(row.product_id),
    productName: String(row.product_name),
    productSku: String(row.product_sku),
    type: (row.type as StockMovement['type']) ?? 'ENTRADA',
    quantity: Number(row.quantity ?? 1),
    previousStock: Number(row.previous_stock ?? 0),
    newStock: Number(row.new_stock ?? 0),
    reason: String(row.reason ?? ''),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

function rowToIncomingDelivery(row: Record<string, unknown>): IncomingDelivery {
  return {
    id: String(row.id),
    code: String(row.code),
    productId: String(row.product_id),
    productName: String(row.product_name),
    productSku: String(row.product_sku),
    supplierName: String(row.supplier_name ?? ''),
    invoiceOrOrderRef: String(row.invoice_or_order_ref ?? ''),
    expectedQuantity: Number(row.expected_quantity ?? 1),
    receivedQuantity: Number(row.received_quantity ?? 0),
    expectedDate: String(row.expected_date ?? ''),
    receivedAt: row.received_at ? String(row.received_at) : undefined,
    status: (row.status as IncomingDeliveryStatus) ?? 'AGENDADO',
    notes: String(row.notes ?? ''),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

function incomingDeliveryToRow(d: IncomingDelivery) {
  return {
    id: d.id,
    code: d.code,
    product_id: d.productId,
    product_name: d.productName,
    product_sku: d.productSku,
    supplier_name: d.supplierName,
    invoice_or_order_ref: d.invoiceOrOrderRef,
    expected_quantity: d.expectedQuantity,
    received_quantity: d.receivedQuantity,
    expected_date: d.expectedDate,
    received_at: d.receivedAt ?? null,
    status: d.status,
    notes: d.notes,
    created_at: d.createdAt,
  };
}

function rowToPromotion(row: Record<string, unknown>): PromoCampaign {
  return {
    id: String(row.id),
    badgeText: String(row.badge_text ?? ''),
    title: String(row.title ?? ''),
    description: String(row.description ?? ''),
    active: row.active !== false,
    highlightColor: (row.highlight_color as PromoCampaign['highlightColor']) ?? 'amber',
    productIds: Array.isArray(row.product_ids) ? (row.product_ids as string[]) : [],
  };
}

function rowToSettings(row: Record<string, unknown>, fallback: StoreSettings): StoreSettings {
  const attendants =
    Array.isArray(row.attendants) && row.attendants.length >= 2
      ? ([row.attendants[0], row.attendants[1]] as StoreSettings['attendants'])
      : fallback.attendants;

  const rawHero = row.hero_card_image ? String(row.hero_card_image).trim() : '';

  return {
    attendants,
    primaryAttendantIndex: row.primary_attendant_index === 1 ? 1 : 0,
    alternateDistribution: Boolean(row.alternate_distribution),
    topBarNotice: String(row.top_bar_notice || fallback.topBarNotice),
    heroCardKicker: String(row.hero_card_kicker || fallback.heroCardKicker),
    heroCardTitle: String(row.hero_card_title || fallback.heroCardTitle),
    heroCardImage: rawHero || HERO_DOOR_IMAGE,
    hoursWeek: String(row.hours_week || fallback.hoursWeek),
    hoursSaturday: String(row.hours_saturday || fallback.hoursSaturday),
    cnpj: String(row.cnpj || fallback.cnpj),
    physicalAddress: String(row.physical_address || fallback.physicalAddress),
    instagramHandle: String(row.instagram_handle || fallback.instagramHandle),
    instagramUrl: String(row.instagram_url || fallback.instagramUrl),
    email: String(row.email || fallback.email),
    warrantyTerms: String(row.warranty_terms || fallback.warrantyTerms),
    paymentTerms: String(row.payment_terms || fallback.paymentTerms),
    adminEmail: String(row.admin_email || fallback.adminEmail),
    adminPassword: '',
  };
}

interface StoreContextValue {
  products: AdminProduct[];
  activeProducts: AdminProduct[];
  quotes: AdminQuote[];
  stockMovements: StockMovement[];
  incomingDeliveries: IncomingDelivery[];
  promotions: PromoCampaign[];
  settings: StoreSettings;
  isAuthenticated: boolean;
  authLoading: boolean;
  tourDismissed: boolean;
  login: (
    email: string,
    password: string,
    keepConnected: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  demoLogin: () => Promise<void>;
  logout: () => Promise<void>;
  updateAdminCredentials: (
    newEmail: string,
    newPassword?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  dismissTour: (dontShowAgain: boolean) => void;
  reopenTour: () => void;
  showTourModal: boolean;
  // Product CRUD
  saveProduct: (product: AdminProduct) => void;
  deleteProduct: (productId: string) => void;
  toggleProductActive: (productId: string) => void;
  // Stock control & incoming deliveries
  adjustStock: (productId: string, type: 'ENTRADA' | 'SAIDA', quantity: number, reason: string) => void;
  saveIncomingDelivery: (
    payload: Omit<IncomingDelivery, 'id' | 'code' | 'createdAt' | 'receivedQuantity'> & {
      id?: string;
      code?: string;
      createdAt?: string;
      receivedQuantity?: number;
    }
  ) => void;
  updateIncomingDeliveryStatus: (deliveryId: string, status: IncomingDeliveryStatus) => void;
  receiveIncomingDelivery: (deliveryId: string, receivedNow: number, closeIfPartial?: boolean) => void;
  deleteIncomingDelivery: (deliveryId: string) => void;
  // Quotes CRM
  captureQuote: (payload: {
    source: 'SITE' | 'BALCAO';
    customerName: string;
    customerPhone: string;
    customerNeighborhood: string;
    attendantPhone: string;
    items: AdminQuoteLineItem[];
    technicalNotes?: string;
    discount?: number;
    deliveryFee?: number;
    status?: QuoteStatus;
  }) => AdminQuote;
  updateQuoteStatus: (quoteId: string, status: QuoteStatus) => void;
  updateQuoteDetails: (
    quoteId: string,
    patch: Partial<
      Pick<
        AdminQuote,
        | 'technicalNotes'
        | 'discount'
        | 'deliveryFee'
        | 'customerName'
        | 'customerPhone'
        | 'customerNeighborhood'
      >
    >
  ) => void;
  deleteQuote: (quoteId: string) => void;
  // Promotions
  savePromotion: (promo: PromoCampaign) => void;
  deletePromotion: (promoId: string) => void;
  togglePromoOnProduct: (promoId: string, productId: string) => void;
  // Settings & WhatsApp distribution
  updateSettings: (patch: Partial<StoreSettings>) => void;
  getNextAttendant: () => StoreSettings['attendants'][number];
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<AdminProduct[]>(() => buildInitialProducts());
  const [quotes, setQuotes] = useState<AdminQuote[]>(() => buildInitialQuotes());
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() =>
    buildInitialStockLog()
  );
  const [incomingDeliveries, setIncomingDeliveries] = useState<IncomingDelivery[]>(() =>
    buildInitialIncomingDeliveries()
  );
  const [promotions, setPromotions] = useState<PromoCampaign[]>(() => buildInitialPromotions());
  const [settings, setSettings] = useState<StoreSettings>(() => buildInitialSettings());

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  const [tourDismissed, setTourDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(KEYS.TOUR_DISMISSED) === 'true';
    } catch {
      return false;
    }
  });

  const [showTourModal, setShowTourModal] = useState<boolean>(false);

  // Fetch public catalog, promotions, and storefront settings from Supabase
  const fetchPublicData = useCallback(async () => {
    try {
      const [prodRes, promoRes, settingsRes] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: true }),
        supabase.from('promotions').select('*').order('created_at', { ascending: true }),
        supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
      ]);

      if (!prodRes.error && prodRes.data && prodRes.data.length > 0) {
        setProducts(prodRes.data.map((r) => rowToProduct(r as Record<string, unknown>)));
      }
      if (!promoRes.error && promoRes.data && promoRes.data.length > 0) {
        setPromotions(promoRes.data.map((r) => rowToPromotion(r as Record<string, unknown>)));
      }
      if (!settingsRes.error && settingsRes.data) {
        setSettings((prev) => rowToSettings(settingsRes.data as Record<string, unknown>, prev));
      }
    } catch {
      // Fallback to initial seed data if offline
    }
  }, []);

  // Fetch private admin data (quotes, stock movements, incoming deliveries) when authenticated
  const fetchAdminData = useCallback(async () => {
    try {
      const [quotesRes, stockRes, delivRes] = await Promise.all([
        supabase.from('quotes').select('*').order('created_at', { ascending: false }),
        supabase
          .from('stock_movements')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(60),
        supabase
          .from('incoming_deliveries')
          .select('*')
          .order('expected_date', { ascending: true }),
      ]);

      if (!quotesRes.error && quotesRes.data) {
        setQuotes(quotesRes.data.map((r) => rowToQuote(r as Record<string, unknown>)));
      }
      if (!stockRes.error && stockRes.data) {
        setStockMovements(
          stockRes.data.map((r) => rowToStockMovement(r as Record<string, unknown>))
        );
      }
      if (!delivRes.error && delivRes.data) {
        setIncomingDeliveries(
          delivRes.data.map((r) => rowToIncomingDelivery(r as Record<string, unknown>))
        );
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    void fetchPublicData();
  }, [fetchPublicData]);

  // Listen to Supabase Auth session state
  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (!mounted) return;
        const authed = Boolean(session?.user);
        setIsAuthenticated(authed);
        setAuthLoading(false);
        if (authed) {
          if (session?.user?.email) {
            setSettings((prev) => ({ ...prev, adminEmail: session.user.email! }));
          }
          void fetchAdminData();
        }
      })
      .catch(() => {
        if (mounted) setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const authed = Boolean(session?.user);
      setIsAuthenticated(authed);
      setAuthLoading(false);
      if (authed) {
        if (session?.user?.email) {
          setSettings((prev) => ({ ...prev, adminEmail: session.user.email! }));
        }
        void fetchAdminData();
        void fetchPublicData();
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchAdminData, fetchPublicData]);

  const login = useCallback(
    async (
      email: string,
      password: string,
      _keepConnected: boolean
    ): Promise<{ ok: boolean; error?: string }> => {
      const cleanEmail = email.trim().toLowerCase();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error || !data.session) {
        return {
          ok: false,
          error: 'E-mail ou senha incorretos. Verifique suas credenciais de lojista.',
        };
      }

      setIsAuthenticated(true);
      if (!tourDismissed) {
        setShowTourModal(true);
      }
      await Promise.all([fetchPublicData(), fetchAdminData()]);
      return { ok: true };
    },
    [tourDismissed, fetchPublicData, fetchAdminData]
  );

  const demoLogin = useCallback(async () => {
    const res = await login('admin@portaemporta.com.br', 'porta123', true);
    if (!res.ok) {
      setIsAuthenticated(true);
      if (!tourDismissed) {
        setShowTourModal(true);
      }
    }
  }, [login, tourDismissed]);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setShowTourModal(false);
  }, []);

  const updateAdminCredentials = useCallback(
    async (
      newEmail: string,
      newPassword?: string
    ): Promise<{ ok: boolean; error?: string }> => {
      const updates: { email?: string; password?: string } = {};
      const cleanEmail = newEmail.trim().toLowerCase();
      if (cleanEmail && cleanEmail !== settings.adminEmail.toLowerCase()) {
        updates.email = cleanEmail;
      }
      if (newPassword && newPassword.trim().length > 0) {
        if (newPassword.trim().length < 6) {
          return { ok: false, error: 'A nova senha deve ter pelo menos 6 caracteres.' };
        }
        updates.password = newPassword.trim();
      }

      if (Object.keys(updates).length === 0) {
        return { ok: true };
      }

      const { error } = await supabase.auth.updateUser(updates);
      if (error) {
        return { ok: false, error: error.message };
      }

      if (updates.email) {
        await supabase
          .from('store_settings')
          .update({ admin_email: updates.email, updated_at: new Date().toISOString() })
          .eq('id', 1);
      }

      return { ok: true };
    },
    [settings.adminEmail]
  );

  const dismissTour = useCallback((dontShowAgain: boolean) => {
    setShowTourModal(false);
    if (dontShowAgain) {
      setTourDismissed(true);
      try {
        localStorage.setItem(KEYS.TOUR_DISMISSED, 'true');
      } catch {
        // ignore
      }
    }
  }, []);

  const reopenTour = useCallback(() => {
    setShowTourModal(true);
  }, []);

  const saveProduct = useCallback((product: AdminProduct) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.map((p) => (p.id === product.id ? product : p));
      }
      return [product, ...prev];
    });
    void supabase.from('products').upsert(productToRow(product), { onConflict: 'id' });
  }, []);

  const deleteProduct = useCallback((productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    void supabase.from('products').delete().eq('id', productId);
  }, []);

  const toggleProductActive = useCallback((productId: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const nextActive = !p.isActive;
        void supabase
          .from('products')
          .update({ is_active: nextActive, updated_at: new Date().toISOString() })
          .eq('id', productId);
        return { ...p, isActive: nextActive };
      })
    );
  }, []);

  const adjustStock = useCallback(
    (productId: string, type: 'ENTRADA' | 'SAIDA', quantity: number, reason: string) => {
      if (quantity <= 0) return;
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const prevStock = p.stockQuantity;
          const nextStock =
            type === 'ENTRADA' ? prevStock + quantity : Math.max(0, prevStock - quantity);
          const movement: StockMovement = {
            id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            productId: p.id,
            productName: p.name,
            productSku: p.sku,
            type,
            quantity,
            previousStock: prevStock,
            newStock: nextStock,
            reason:
              reason.trim() || (type === 'ENTRADA' ? 'Entrada de fornecedor' : 'Saída manual'),
            createdAt: new Date().toISOString(),
          };
          setStockMovements((log) => [movement, ...log].slice(0, 60));

          void supabase
            .from('products')
            .update({ stock_quantity: nextStock, updated_at: new Date().toISOString() })
            .eq('id', p.id);

          void supabase.from('stock_movements').insert({
            id: movement.id,
            product_id: movement.productId,
            product_name: movement.productName,
            product_sku: movement.productSku,
            type: movement.type,
            quantity: movement.quantity,
            previous_stock: movement.previousStock,
            new_stock: movement.newStock,
            reason: movement.reason,
            created_at: movement.createdAt,
          });

          return { ...p, stockQuantity: nextStock };
        })
      );
    },
    []
  );

  const saveIncomingDelivery = useCallback(
    (
      payload: Omit<IncomingDelivery, 'id' | 'code' | 'createdAt' | 'receivedQuantity'> & {
        id?: string;
        code?: string;
        createdAt?: string;
        receivedQuantity?: number;
      }
    ) => {
      setIncomingDeliveries((prev) => {
        if (payload.id) {
          return prev.map((item) => {
            if (item.id !== payload.id) return item;
            const updated: IncomingDelivery = {
              ...item,
              ...payload,
              id: item.id,
              code: item.code,
              createdAt: item.createdAt,
              receivedQuantity: payload.receivedQuantity ?? item.receivedQuantity,
            };
            void supabase
              .from('incoming_deliveries')
              .upsert(incomingDeliveryToRow(updated), { onConflict: 'id' });
            return updated;
          });
        }
        const nextNum = 305 + prev.length;
        const created: IncomingDelivery = {
          ...payload,
          id: `del-${Date.now()}`,
          code: `REC-${nextNum}`,
          receivedQuantity: payload.receivedQuantity ?? 0,
          createdAt: new Date().toISOString(),
        };
        void supabase.from('incoming_deliveries').insert(incomingDeliveryToRow(created));
        return [created, ...prev];
      });
    },
    []
  );

  const updateIncomingDeliveryStatus = useCallback(
    (deliveryId: string, status: IncomingDeliveryStatus) => {
      const nowIso = new Date().toISOString();
      setIncomingDeliveries((prev) =>
        prev.map((d) => {
          if (d.id !== deliveryId) return d;
          const nextReceivedAt = status === 'RECEBIDO' ? nowIso : d.receivedAt;
          void supabase
            .from('incoming_deliveries')
            .update({
              status,
              received_at: nextReceivedAt ?? null,
            })
            .eq('id', deliveryId);
          return {
            ...d,
            status,
            receivedAt: nextReceivedAt,
          };
        })
      );
    },
    []
  );

  const receiveIncomingDelivery = useCallback(
    (deliveryId: string, receivedNow: number, closeIfPartial = false) => {
      if (receivedNow <= 0) return;
      const target = incomingDeliveries.find((d) => d.id === deliveryId);
      if (!target || target.status === 'RECEBIDO' || target.status === 'CANCELADO') return;

      const totalReceived = target.receivedQuantity + receivedNow;
      const isComplete = totalReceived >= target.expectedQuantity || closeIfPartial;

      const refLabel = target.invoiceOrOrderRef ? ` (${target.invoiceOrOrderRef})` : '';
      const reason = `Recebimento ${target.code} · ${target.supplierName}${refLabel}`;

      adjustStock(target.productId, 'ENTRADA', receivedNow, reason);

      const nowIso = new Date().toISOString();
      setIncomingDeliveries((prev) =>
        prev.map((d) => {
          if (d.id !== deliveryId) return d;
          const nextStatus = isComplete ? 'RECEBIDO' : d.status;
          const nextReceivedAt = isComplete ? nowIso : d.receivedAt;
          void supabase
            .from('incoming_deliveries')
            .update({
              received_quantity: totalReceived,
              status: nextStatus,
              received_at: nextReceivedAt ?? null,
            })
            .eq('id', deliveryId);
          return {
            ...d,
            receivedQuantity: totalReceived,
            status: nextStatus,
            receivedAt: nextReceivedAt,
          };
        })
      );
    },
    [incomingDeliveries, adjustStock]
  );

  const deleteIncomingDelivery = useCallback((deliveryId: string) => {
    setIncomingDeliveries((prev) => prev.filter((d) => d.id !== deliveryId));
    void supabase.from('incoming_deliveries').delete().eq('id', deliveryId);
  }, []);

  const captureQuote = useCallback(
    (payload: {
      source: 'SITE' | 'BALCAO';
      customerName: string;
      customerPhone: string;
      customerNeighborhood: string;
      attendantPhone: string;
      items: AdminQuoteLineItem[];
      technicalNotes?: string;
      discount?: number;
      deliveryFee?: number;
      status?: QuoteStatus;
    }): AdminQuote => {
      const nextNum = 2404 + quotes.length;
      const newQuote: AdminQuote = {
        id: `qt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        code: `ORC-${nextNum}`,
        createdAt: new Date().toISOString(),
        source: payload.source,
        status: payload.status ?? 'NOVO',
        customerName: payload.customerName.trim() || 'Cliente via WhatsApp',
        customerPhone: payload.customerPhone.trim() || 'Não informado',
        customerNeighborhood: payload.customerNeighborhood.trim() || 'A confirmar',
        attendantPhone: payload.attendantPhone,
        items: payload.items,
        technicalNotes: payload.technicalNotes ?? '',
        discount: payload.discount ?? 0,
        deliveryFee: payload.deliveryFee ?? 0,
      };

      setQuotes((prev) => [newQuote, ...prev]);

      // Persist quote to Supabase (allowed for both anonymous site visitors and authenticated shopkeepers)
      // Note: DB trigger `trg_increment_quote_counts` automatically increments quote_count on products!
      void supabase.from('quotes').insert(quoteToRow(newQuote));

      // Optimistically increment quote counter on matching products in local state
      const quotedIds = new Set(payload.items.map((i) => i.productId).filter(Boolean));
      if (quotedIds.size > 0) {
        setProducts((prev) =>
          prev.map((p) => (quotedIds.has(p.id) ? { ...p, quoteCount: p.quoteCount + 1 } : p))
        );
      }

      return newQuote;
    },
    [quotes.length]
  );

  const updateQuoteStatus = useCallback((quoteId: string, status: QuoteStatus) => {
    setQuotes((prev) => prev.map((q) => (q.id === quoteId ? { ...q, status } : q)));
    void supabase.from('quotes').update({ status }).eq('id', quoteId);
  }, []);

  const updateQuoteDetails = useCallback(
    (
      quoteId: string,
      patch: Partial<
        Pick<
          AdminQuote,
          | 'technicalNotes'
          | 'discount'
          | 'deliveryFee'
          | 'customerName'
          | 'customerPhone'
          | 'customerNeighborhood'
        >
      >
    ) => {
      setQuotes((prev) => prev.map((q) => (q.id === quoteId ? { ...q, ...patch } : q)));

      const dbPatch: Record<string, unknown> = {};
      if (patch.technicalNotes !== undefined) dbPatch.technical_notes = patch.technicalNotes;
      if (patch.discount !== undefined) dbPatch.discount = patch.discount;
      if (patch.deliveryFee !== undefined) dbPatch.delivery_fee = patch.deliveryFee;
      if (patch.customerName !== undefined) dbPatch.customer_name = patch.customerName;
      if (patch.customerPhone !== undefined) dbPatch.customer_phone = patch.customerPhone;
      if (patch.customerNeighborhood !== undefined)
        dbPatch.customer_neighborhood = patch.customerNeighborhood;

      if (Object.keys(dbPatch).length > 0) {
        void supabase.from('quotes').update(dbPatch).eq('id', quoteId);
      }
    },
    []
  );

  const deleteQuote = useCallback((quoteId: string) => {
    setQuotes((prev) => prev.filter((q) => q.id !== quoteId));
    void supabase.from('quotes').delete().eq('id', quoteId);
  }, []);

  const syncPromoBadgesToProducts = useCallback((nextPromos: PromoCampaign[]) => {
    setProducts((currProducts) =>
      currProducts.map((p) => {
        const matching = nextPromos.find((c) => c.active && c.productIds.includes(p.id));
        const nextBadge = matching?.badgeText;
        if (p.promoBadge !== nextBadge) {
          void supabase
            .from('products')
            .update({ promo_badge: nextBadge ?? null, updated_at: new Date().toISOString() })
            .eq('id', p.id);
        }
        return { ...p, promoBadge: nextBadge };
      })
    );
  }, []);

  const savePromotion = useCallback(
    (promo: PromoCampaign) => {
      setPromotions((prev) => {
        const exists = prev.some((c) => c.id === promo.id);
        const nextPromos = exists
          ? prev.map((c) => (c.id === promo.id ? promo : c))
          : [promo, ...prev];
        syncPromoBadgesToProducts(nextPromos);
        return nextPromos;
      });

      void supabase.from('promotions').upsert(
        {
          id: promo.id,
          badge_text: promo.badgeText,
          title: promo.title,
          description: promo.description,
          active: promo.active,
          highlight_color: promo.highlightColor,
          product_ids: promo.productIds,
        },
        { onConflict: 'id' }
      );
    },
    [syncPromoBadgesToProducts]
  );

  const deletePromotion = useCallback(
    (promoId: string) => {
      setPromotions((prev) => {
        const nextPromos = prev.filter((c) => c.id !== promoId);
        syncPromoBadgesToProducts(nextPromos);
        return nextPromos;
      });
      void supabase.from('promotions').delete().eq('id', promoId);
    },
    [syncPromoBadgesToProducts]
  );

  const togglePromoOnProduct = useCallback(
    (promoId: string, productId: string) => {
      setPromotions((prev) => {
        const nextPromos = prev.map((c) => {
          if (c.id !== promoId) return c;
          const has = c.productIds.includes(productId);
          const nextIds = has
            ? c.productIds.filter((id) => id !== productId)
            : [...c.productIds, productId];
          void supabase.from('promotions').update({ product_ids: nextIds }).eq('id', promoId);
          return {
            ...c,
            productIds: nextIds,
          };
        });
        syncPromoBadgesToProducts(nextPromos);
        return nextPromos;
      });
    },
    [syncPromoBadgesToProducts]
  );

  const updateSettings = useCallback((patch: Partial<StoreSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void supabase
        .from('store_settings')
        .upsert(
          {
            id: 1,
            attendants: next.attendants,
            primary_attendant_index: next.primaryAttendantIndex,
            alternate_distribution: next.alternateDistribution,
            top_bar_notice: next.topBarNotice,
            hero_card_kicker: next.heroCardKicker,
            hero_card_title: next.heroCardTitle,
            hero_card_image:
              next.heroCardImage === HERO_DOOR_IMAGE ? '' : next.heroCardImage,
            hours_week: next.hoursWeek,
            hours_saturday: next.hoursSaturday,
            cnpj: next.cnpj,
            physical_address: next.physicalAddress,
            instagram_handle: next.instagramHandle,
            instagram_url: next.instagramUrl,
            email: next.email,
            warranty_terms: next.warrantyTerms,
            payment_terms: next.paymentTerms,
            admin_email: next.adminEmail,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );
      return next;
    });
  }, []);

  const getNextAttendant = useCallback(() => {
    if (!settings.alternateDistribution) {
      return settings.attendants[settings.primaryAttendantIndex];
    }
    try {
      const current = Number(localStorage.getItem(KEYS.ROUND_ROBIN) ?? '0');
      const idx = current % 2;
      localStorage.setItem(KEYS.ROUND_ROBIN, String(current + 1));
      return settings.attendants[idx];
    } catch {
      return settings.attendants[0];
    }
  }, [settings]);

  const activeProducts = products.filter((p) => p.isActive);

  return (
    <StoreContext.Provider
      value={{
        products,
        activeProducts,
        quotes,
        stockMovements,
        incomingDeliveries,
        promotions,
        settings,
        isAuthenticated,
        authLoading,
        tourDismissed,
        login,
        demoLogin,
        logout,
        updateAdminCredentials,
        dismissTour,
        reopenTour,
        showTourModal,
        saveProduct,
        deleteProduct,
        toggleProductActive,
        adjustStock,
        saveIncomingDelivery,
        updateIncomingDeliveryStatus,
        receiveIncomingDelivery,
        deleteIncomingDelivery,
        captureQuote,
        updateQuoteStatus,
        updateQuoteDetails,
        deleteQuote,
        savePromotion,
        deletePromotion,
        togglePromoOnProduct,
        updateSettings,
        getNextAttendant,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return ctx;
}
