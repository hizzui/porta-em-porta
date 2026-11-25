export type SaleMode = 'KIT' | 'COMPONENT' | 'SERVICE';

export type ShowcaseFilterKey =
  | 'ALL'
  | 'PORTA_PIVOTANTE'
  | 'PORTA_CORRER'
  | 'KIT_MONTADO'
  | 'FECHADURA_DIGITAL_PUXADOR'
  | 'PECA_AVULSA';

export type ProductCategory =
  | 'KIT_PORTA_MADEIRA'
  | 'PORTA_PIVOTANTE'
  | 'PORTA_CORRER'
  | 'FECHADURA_DIGITAL'
  | 'PUXADOR'
  | 'FOLHA_AVULSA'
  | 'BATENTE'
  | 'FECHADURA'
  | 'SERVICO_INSTALACAO';

export type MaterialType = 'MADEIRA' | 'ALUMINIO' | 'ACO_INOX' | 'DIGITAL' | 'SERVICO';

export type EnvironmentType = 'INTERNA' | 'EXTERNA' | 'BANHEIRO' | 'UNIVERSAL';

export type OpeningDirection =
  | 'RIGHT_IN'
  | 'LEFT_IN'
  | 'RIGHT_OUT'
  | 'LEFT_OUT'
  | 'PIVOT_RIGHT'
  | 'PIVOT_LEFT';

export interface DimensionOption {
  id: string;
  label: string;
  recommendedGap: string;
  widthCm: number;
  heightCm: number;
  priceDelta: number;
}

export interface KitAddonOption {
  id: string;
  label: string;
  description: string;
  priceDelta: number;
  isDefault?: boolean;
  note?: string;
}

export interface FinishOption {
  id: string;
  label: string;
  hexColor: string;
  priceDelta: number;
}

export interface KitConfiguration {
  dimension: DimensionOption;
  openingDirection: OpeningDirection;
  finish: FinishOption;
  frameOption: KitAddonOption;
  trimOption: KitAddonOption;
  hardwareOption: KitAddonOption;
  includeLockInstallation: boolean;
}

export interface KitBuilderSchema {
  isPivot: boolean;
  dimensions: DimensionOption[];
  finishes: FinishOption[];
  frameOptions: KitAddonOption[];
  trimOptions: KitAddonOption[];
  hardwareOptions: KitAddonOption[];
}

export interface ComponentVariant {
  id: string;
  sku: string;
  label: string;
  attributeName: string;
  hexColor?: string;
  price: number;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  shortDescription: string;
  saleMode: SaleMode;
  filterTags: ShowcaseFilterKey[];
  category: ProductCategory;
  material: MaterialType;
  environments: EnvironmentType[];
  availableWidthsCm: number[];
  basePrice: number;
  promotionalPrice?: number;
  priceOnRequest?: boolean;
  images: string[];
  rating: number;
  reviewCount: number;
  technicalSpecs: Record<string, string>;
  kitSchema?: KitBuilderSchema;
  variants?: ComponentVariant[];
}

export interface QuoteItem {
  quoteItemId: string;
  product: Product;
  quantity: number;
  estimatedUnitPrice: number;
  kitConfiguration?: KitConfiguration;
  selectedVariant?: ComponentVariant;
}
