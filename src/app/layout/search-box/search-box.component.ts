import { Component, ElementRef, HostListener, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { Subject, combineLatest, debounceTime, distinctUntilChanged, filter, map, startWith, switchMap, takeUntil } from 'rxjs';
import { AnalyticsService } from '../../core/analytics.service';
import { CatalogService } from '../../core/catalog.service';
import { Category, Product } from '../../core/models';
import { defaultVariant } from '../../core/product-utils';

@Component({
    selector: 'app-search-box',
    templateUrl: './search-box.component.html',
    styleUrls: ['./search-box.component.scss'],
    standalone: false
})
export class SearchBoxComponent implements OnInit, OnDestroy {
  categories: Category[] = [];
  q = '';
  cat = '';
  results: Product[] = [];
  open = false;
  active = -1;
  readonly listId = 'search-suggestions';

  private query$ = new Subject<string>();
  private cat$ = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(private catalog: CatalogService, private router: Router, private route: ActivatedRoute, private host: ElementRef<HTMLElement>, private analytics: AnalyticsService) {}

  ngOnInit(): void {
    this.catalog.getCategories().subscribe(c => (this.categories = c));

    combineLatest([
      this.query$.pipe(debounceTime(150), map(s => s.trim()), distinctUntilChanged()),
      this.cat$.pipe(startWith(this.cat)),
    ])
      .pipe(switchMap(([q, cat]) => this.catalog.suggest(q, cat)), takeUntil(this.destroy$))
      .subscribe(r => {
        this.results = r;
        this.active = -1;
        this.open = this.q.trim().length >= 2;
      });

    // Keep the box in sync with the catalog URL (e.g. after reload / back).
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd), startWith(null), takeUntil(this.destroy$))
      .subscribe(() => {
        const tree = this.router.parseUrl(this.router.url);
        if (this.router.url.startsWith('/magazin')) {
          this.q = tree.queryParams['q'] ?? '';
          this.cat = tree.queryParams['cat'] ?? '';
        }
        this.open = false;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onInput(v: string): void {
    this.q = v;
    if (v.trim().length < 2) {
      this.open = false;
      this.results = [];
    }
    this.query$.next(v);
  }

  onCat(v: string): void {
    this.cat = v;
    this.cat$.next(v);
  }

  onKeydown(e: KeyboardEvent): void {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!this.open && this.results.length) this.open = true;
      if (!this.results.length) return;
      e.preventDefault();
      const n = this.results.length + 1; // + "vezi toate"
      this.active = e.key === 'ArrowDown' ? (this.active + 1) % n : (this.active - 1 + n) % n;
    } else if (e.key === 'Escape') {
      if (this.open) {
        e.stopPropagation();
        this.open = false;
        this.active = -1;
      }
    } else if (e.key === 'Enter' && this.open && this.active >= 0 && this.active < this.results.length) {
      e.preventDefault();
      this.goTo(this.results[this.active]);
    }
  }

  submit(): void {
    const q = this.q.trim();
    this.open = false;
    this.router.navigate(['/magazin'], { queryParams: { q: q || null, cat: this.cat || null } });
  }

  goTo(p: Product): void {
    this.open = false;
    this.analytics.track(p.id, 'click');
    this.router.navigate(['/produs', p.slug]);
  }

  priceOf(p: Product): number {
    return defaultVariant(p).price;
  }

  imageOf(p: Product): string {
    return defaultVariant(p).images[0];
  }

  categoryName(p: Product): string {
    return this.catalog.categoryById(p.categoryId)?.name ?? '';
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: Event): void {
    if (!this.host.nativeElement.contains(e.target as Node)) this.open = false;
  }

  @HostListener('focusout', ['$event'])
  onFocusOut(e: FocusEvent): void {
    if (!this.host.nativeElement.contains(e.relatedTarget as Node | null)) this.open = false;
  }
}
