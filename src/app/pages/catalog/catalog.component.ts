import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Params, Router } from '@angular/router';
import { Subject, switchMap, takeUntil, tap } from 'rxjs';
import { CatalogService, SORT_OPTIONS } from '../../core/catalog.service';
import { CatalogQuery, CatalogResult, Category, SortKey } from '../../core/models';

/**
 * URL query params (Romanian, kept stable so links/back/reload work):
 * q, cat, pret_min, pret_max, culoare (comma list), stoc=1, reduceri=1, sort, pagina
 */
function toQuery(p: ParamMap): CatalogQuery {
  const num = (k: string) => {
    const v = p.get(k);
    const n = v == null || v === '' ? NaN : Number(v);
    return isNaN(n) ? undefined : n;
  };
  const sort = p.get('sort') as SortKey | null;
  return {
    q: p.get('q') ?? undefined,
    cat: p.get('cat') ?? undefined,
    min: num('pret_min'),
    max: num('pret_max'),
    colors: (p.get('culoare') ?? '').split(',').filter(Boolean),
    inStock: p.get('stoc') === '1',
    sale: p.get('reduceri') === '1',
    sort: SORT_OPTIONS.some(o => o.value === sort) ? sort! : 'popular',
    page: num('pagina') ?? 1,
  };
}

@Component({
    selector: 'app-catalog',
    templateUrl: './catalog.component.html',
    styleUrls: ['./catalog.component.scss'],
    standalone: false
})
export class CatalogComponent implements OnInit, OnDestroy {
  readonly sortOptions = SORT_OPTIONS;
  query: CatalogQuery = {};
  result?: CatalogResult;
  category?: Category;
  priceMin: number | null = null;
  priceMax: number | null = null;
  filtersOpen = false;
  private destroy$ = new Subject<void>();

  constructor(private route: ActivatedRoute, private router: Router, private catalog: CatalogService) {}

  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(
        tap(p => {
          this.query = toQuery(p);
          this.category = this.catalog.categoryBySlug(this.query.cat);
          this.priceMin = this.query.min ?? null;
          this.priceMax = this.query.max ?? null;
        }),
        switchMap(() => this.catalog.search(this.query)),
        takeUntil(this.destroy$),
      )
      .subscribe(r => (this.result = r));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get title(): string {
    if (this.query.q) return `Rezultate pentru „${this.query.q}”`;
    if (this.category) return this.category.name;
    if (this.query.sale) return 'Reduceri';
    return 'Magazin';
  }

  get activeCount(): number {
    const q = this.query;
    return (q.cat ? 1 : 0) + (q.min != null || q.max != null ? 1 : 0) + (q.colors?.length ?? 0) + (q.inStock ? 1 : 0) + (q.sale ? 1 : 0);
  }

  /** Merge params into the URL; any filter change goes back to page 1. */
  update(params: Params, keepPage = false): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: keepPage ? params : { ...params, pagina: null },
      queryParamsHandling: 'merge',
    });
  }

  setCategory(slug: string | null): void {
    this.update({ cat: slug });
  }

  applyPrice(): void {
    let min = this.priceMin;
    let max = this.priceMax;
    if (min != null && max != null && min > max) [min, max] = [max, min];
    this.update({ pret_min: min ?? null, pret_max: max ?? null });
  }

  toggleColor(c: string): void {
    const set = new Set(this.query.colors);
    set.has(c) ? set.delete(c) : set.add(c);
    this.update({ culoare: set.size ? [...set].join(',') : null });
  }

  toggleFlag(key: 'stoc' | 'reduceri', on: boolean): void {
    this.update({ [key]: on ? 1 : null });
  }

  setSort(s: string): void {
    this.update({ sort: s === 'popular' ? null : s });
  }

  goPage(n: number): void {
    this.update({ pagina: n > 1 ? n : null }, true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  clearAll(): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: this.query.q ? { q: this.query.q } : {} });
  }

  colorLabel(value: string): string {
    return this.result?.colors.find(c => c.value === value)?.label ?? value;
  }

  get pageList(): number[] {
    return Array.from({ length: this.result?.pages ?? 1 }, (_, i) => i + 1);
  }
}
