import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ARTICLES, CATEGORIES, POPULAR_CATEGORY_SLUGS, PRODUCTS } from './demo-data';
import { Article, CatalogQuery, CatalogResult, Category, Facet, Product, SortKey } from './models';
import { inStock, isOnSale, minPrice, normalize } from './product-utils';

export type ProductTab = 'bestsellers' | 'featured' | 'sale';

export const PAGE_SIZE = 12;

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'popular', label: 'Popularitate' },
  { value: 'newest', label: 'Cele mai noi' },
  { value: 'price-asc', label: 'Preț crescător' },
  { value: 'price-desc', label: 'Preț descrescător' },
  { value: 'rating', label: 'Evaluare' },
];

const COLOR_FAMILIES: Record<string, { label: string; hex: string }> = {
  alb: { label: 'Alb', hex: '#f4f3ef' },
  crem: { label: 'Crem / bej', hex: '#e3d6bf' },
  lemn: { label: 'Lemn natur', hex: '#c49a6c' },
  maro: { label: 'Maro', hex: '#7a4e33' },
  gri: { label: 'Gri', hex: '#9a9a96' },
  negru: { label: 'Negru', hex: '#222222' },
  verde: { label: 'Verde', hex: '#4f6b45' },
  albastru: { label: 'Albastru', hex: '#7d9cbc' },
  galben: { label: 'Galben', hex: '#d8a32b' },
  portocaliu: { label: 'Portocaliu', hex: '#c2562f' },
};

const FIRST_WORD_FAMILY: Record<string, string> = {
  alb: 'alb', ivoire: 'crem', nisip: 'crem', bej: 'crem', stejar: 'lemn', frasin: 'lemn', natur: 'lemn',
  coniac: 'maro', maro: 'maro', nuc: 'maro', gri: 'gri', grafit: 'gri', negru: 'negru', verde: 'verde',
  salvie: 'verde', albastru: 'albastru', bleu: 'albastru', mustar: 'galben', teracota: 'portocaliu',
};

export function colorFamily(colorName: string): string {
  const first = normalize(colorName).split(/\s+/)[0];
  return FIRST_WORD_FAMILY[first] ?? first;
}

/**
 * Catalog access. Uses the demo data in `demo-data.ts`; every public method
 * returns an Observable so this class can be swapped for an HttpClient-backed
 * implementation without touching components.
 */
@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly products = PRODUCTS;
  private readonly categories = CATEGORIES;

  getCategories(): Observable<Category[]> {
    return of(this.categories);
  }

  getPopularCategories(): Observable<Category[]> {
    return of(POPULAR_CATEGORY_SLUGS.map(s => this.categories.find(c => c.slug === s)!).filter(Boolean));
  }

  /** Number of products per category id. */
  getCategoryCounts(): Observable<Record<string, number>> {
    const counts: Record<string, number> = {};
    for (const p of this.products) counts[p.categoryId] = (counts[p.categoryId] ?? 0) + 1;
    return of(counts);
  }

  /** Synchronous lookups used for labels and cart resolution. */
  categoryById(id: string): Category | undefined {
    return this.categories.find(c => c.id === id);
  }

  categoryBySlug(slug: string | null | undefined): Category | undefined {
    return slug ? this.categories.find(c => c.slug === slug) : undefined;
  }

  productById(id: string): Product | undefined {
    return this.products.find(p => p.id === id);
  }

  getProductBySlug(slug: string): Observable<Product | undefined> {
    return of(this.products.find(p => p.slug === slug));
  }

  getProductsByIds(ids: string[]): Observable<Product[]> {
    return of(ids.map(id => this.productById(id)).filter((p): p is Product => !!p));
  }

  getTab(tab: ProductTab, limit = 8): Observable<Product[]> {
    let list: Product[];
    switch (tab) {
      case 'bestsellers':
        list = [...this.products].sort((a, b) => b.sold - a.sold);
        break;
      case 'featured':
        list = this.products.filter(p => p.tags.includes('featured'));
        break;
      case 'sale':
        list = this.products.filter(isOnSale);
        break;
    }
    return of(list.slice(0, limit));
  }

  getRelated(p: Product, limit = 4): Observable<Product[]> {
    const same = this.products.filter(x => x.id !== p.id && x.categoryId === p.categoryId);
    const rest = this.products.filter(x => x.id !== p.id && x.categoryId !== p.categoryId).sort((a, b) => b.sold - a.sold);
    return of([...same, ...rest].slice(0, limit));
  }

  /** Live search suggestions for the header search box. */
  suggest(q: string, categorySlug?: string, limit = 6): Observable<Product[]> {
    if (normalize(q).trim().length < 2) return of([]);
    const cat = this.categoryBySlug(categorySlug);
    return of(
      this.matchText(this.products, q)
        .filter(p => !cat || p.categoryId === cat.id)
        .sort((a, b) => b.sold - a.sold)
        .slice(0, limit),
    );
  }

  getArticles(): Observable<Article[]> {
    return of(ARTICLES);
  }

  getArticle(slug: string): Observable<Article | undefined> {
    return of(ARTICLES.find(a => a.slug === slug));
  }

  search(query: CatalogQuery): Observable<CatalogResult> {
    const cat = this.categoryBySlug(query.cat);
    const byText = query.q ? this.matchText(this.products, query.q) : this.products;
    const byCat = cat ? byText.filter(p => p.categoryId === cat.id) : byText;

    const colors = query.colors ?? [];
    const filtered = byCat.filter(p => {
      if (query.min != null && !p.variants.some(v => v.price >= query.min!)) return false;
      if (query.max != null && !p.variants.some(v => v.price <= query.max!)) return false;
      if (colors.length && !p.variants.some(v => colors.includes(colorFamily(v.colorName)))) return false;
      if (query.inStock && !inStock(p)) return false;
      if (query.sale && !isOnSale(p)) return false;
      return true;
    });

    const sorted = this.sort(filtered, query.sort ?? 'popular');
    const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
    const page = Math.min(Math.max(1, query.page ?? 1), pages);

    const prices = byCat.flatMap(p => p.variants.map(v => v.price));

    return of({
      items: sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
      total: sorted.length,
      page,
      pages,
      priceRange: { min: prices.length ? Math.min(...prices) : 0, max: prices.length ? Math.max(...prices) : 0 },
      categories: this.categoryFacets(byText),
      colors: this.colorFacets(byCat),
      inStockCount: byCat.filter(inStock).length,
      saleCount: byCat.filter(isOnSale).length,
    });
  }

  private matchText(list: Product[], q: string): Product[] {
    const tokens = normalize(q).split(/\s+/).filter(Boolean);
    if (!tokens.length) return list;
    return list.filter(p => {
      const hay = normalize(
        [p.name, this.categoryById(p.categoryId)?.name ?? '', p.shortDescription, ...p.specs.map(s => s.value)].join(' '),
      );
      return tokens.every(t => hay.includes(t));
    });
  }

  private sort(list: Product[], key: SortKey): Product[] {
    const copy = [...list];
    switch (key) {
      case 'newest': return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      case 'price-asc': return copy.sort((a, b) => minPrice(a) - minPrice(b));
      case 'price-desc': return copy.sort((a, b) => minPrice(b) - minPrice(a));
      case 'rating': return copy.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
      default: return copy.sort((a, b) => b.sold - a.sold);
    }
  }

  private categoryFacets(list: Product[]): Facet[] {
    return this.categories
      .map(c => ({ value: c.slug, label: c.name, count: list.filter(p => p.categoryId === c.id).length }))
      .filter(f => f.count > 0);
  }

  private colorFacets(list: Product[]): Facet[] {
    const counts = new Map<string, number>();
    for (const p of list) {
      const fams = new Set(p.variants.map(v => colorFamily(v.colorName)));
      fams.forEach(f => counts.set(f, (counts.get(f) ?? 0) + 1));
    }
    return Object.entries(COLOR_FAMILIES)
      .filter(([key]) => counts.has(key))
      .map(([key, f]) => ({ value: key, label: f.label, hex: f.hex, count: counts.get(key)! }));
  }
}
