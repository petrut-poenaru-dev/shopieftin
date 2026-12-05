export interface Category {
  id: string;
  slug: string;
  name: string;
  image: string;
  icon: string;
  /** Short line shown in the mega menu. */
  blurb: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  colorName: string;
  colorHex: string;
  images: string[];
  price: number;
  oldPrice?: number;
  stock: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export type ProductTag = 'bestseller' | 'featured' | 'new';

export interface Product {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  /** Technical details shown as label/value rows (e.g. Material, Capacitate). */
  specs: ProductSpec[];
  /** Optional presentation video (mp4), shown as the last slide in the product gallery. */
  video?: string;
  tags: ProductTag[];
  /** Omitted when there are no reviews yet. */
  rating?: number;
  reviews?: number;
  /** Units sold – used for the "Cele mai vândute" ordering. */
  sold: number;
  createdAt: string;
  variants: ProductVariant[];
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  body: string[];
  image: string;
  date: string;
  category: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  qty: number;
}

/** A cart item resolved against the catalog. */
export interface CartLine extends CartItem {
  product: Product;
  variant: ProductVariant;
  lineTotal: number;
}

export type SortKey = 'popular' | 'newest' | 'price-asc' | 'price-desc' | 'rating';

export interface CatalogQuery {
  q?: string;
  cat?: string;
  min?: number;
  max?: number;
  colors?: string[];
  inStock?: boolean;
  sale?: boolean;
  sort?: SortKey;
  page?: number;
}

export interface Facet {
  value: string;
  label: string;
  count: number;
  hex?: string;
}

export interface CatalogResult {
  items: Product[];
  total: number;
  page: number;
  pages: number;
  priceRange: { min: number; max: number };
  categories: Facet[];
  colors: Facet[];
  inStockCount: number;
  saleCount: number;
}
