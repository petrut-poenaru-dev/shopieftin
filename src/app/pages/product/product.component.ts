import { Component, OnDestroy, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, combineLatest, map, switchMap, takeUntil } from 'rxjs';
import { AnalyticsService } from '../../core/analytics.service';
import { CatalogService } from '../../core/catalog.service';
import { Category, Product, ProductVariant } from '../../core/models';
import { findVariant } from '../../core/product-utils';

@Component({
    selector: 'app-product',
    template: `
    <ng-container *ngIf="loaded">
      <div class="container" *ngIf="product && variant; else notFound">
        <ol class="crumbs left" aria-label="Breadcrumb">
          <li><a routerLink="/">Acasă</a></li>
          <li><a routerLink="/magazin">Magazin</a></li>
          <li *ngIf="category"><a [routerLink]="['/magazin']" [queryParams]="{ cat: category.slug }">{{ category.name }}</a></li>
          <li aria-current="page">{{ product.name }}</li>
        </ol>
        <div class="top">
          <app-gallery [images]="variant.images" [video]="product.video" [alt]="product.name + ', ' + variant.colorName"></app-gallery>
          <app-product-buy [product]="product" [variant]="variant" (variantChange)="selectVariant($event)"></app-product-buy>
        </div>

        <section class="details" aria-label="Detalii produs">
          <div class="dtabs" role="tablist">
            <button type="button" role="tab" *ngFor="let t of tabs; let i = index" [id]="'dt-' + t.id" [attr.aria-selected]="tab === t.id"
              aria-controls="dt-panel" [attr.tabindex]="tab === t.id ? 0 : -1" (click)="tab = t.id" (keydown)="onTabKey($event, i)">{{ t.label }}</button>
          </div>
          <div id="dt-panel" role="tabpanel" [attr.aria-labelledby]="'dt-' + tab" class="panel">
            <p *ngIf="tab === 'desc'">{{ product.description }}</p>
            <table *ngIf="tab === 'spec'" class="spec">
              <tr *ngFor="let s of product.specs"><th scope="row">{{ s.label }}</th><td>{{ s.value }}</td></tr>
              <tr *ngIf="product.variants.length > 1"><th scope="row">Culori disponibile</th><td>{{ colorNames }}</td></tr>
              <tr><th scope="row">Cod produs</th><td>{{ variant.sku }}</td></tr>
            </table>
            <div *ngIf="tab === 'ship'">
              <p>Livrare prin curier în 3–7 zile lucrătoare. Livrarea este gratuită pentru comenzile de peste 200 lei; sub acest prag costă 19 lei.</p>
              <p>Poți returna produsul în 30 de zile. Detalii pe paginile <a class="link-btn" routerLink="/livrare">Livrare</a> și <a class="link-btn" routerLink="/retur">Retur</a>.</p>
            </div>
          </div>
        </section>

        <section class="section related" aria-labelledby="rel-title" *ngIf="related.length">
          <div class="section-title"><h2 id="rel-title">Produse similare</h2></div>
          <div class="product-grid"><app-product-card *ngFor="let p of related" [product]="p"></app-product-card></div>
        </section>
      </div>
    </ng-container>
    <ng-template #notFound>
      <div class="container nf">
        <h1>Produsul nu a fost găsit</h1>
        <p>Este posibil să fi fost retras din catalog.</p>
        <a class="btn" routerLink="/magazin">Înapoi la magazin</a>
      </div>
    </ng-template>`,
    styles: [`
    .crumbs.left { justify-content: flex-start; padding: 24px 0; }
    .top { display: grid; grid-template-columns: 1fr 1fr; gap: 50px; align-items: start; }
    .details { margin-top: 60px; border-top: 1px solid var(--c-line); }
    .dtabs { display: flex; justify-content: center; gap: 30px; flex-wrap: wrap; }
    .dtabs button { border: 0; background: none; padding: 18px 0 14px; border-top: 2px solid transparent; margin-top: -1px;
      font: 600 15px var(--font-head); text-transform: uppercase; color: var(--c-muted); }
    .dtabs button[aria-selected=true] { color: var(--c-text); border-top-color: var(--c-olive); }
    .panel { max-width: 820px; margin: 10px auto 0; color: var(--c-muted); }
    .spec { width: 100%; border-collapse: collapse; }
    .spec th, .spec td { text-align: left; padding: 12px 14px; border-bottom: 1px solid var(--c-line); }
    .spec th { color: var(--c-text); width: 35%; background: var(--c-cream); }
    .related { padding-bottom: 40px; }
    .nf { text-align: center; padding: 100px 15px; }
    @media (max-width: 900px) { .top { grid-template-columns: 1fr; gap: 24px; } .crumbs.left { padding: 14px 0; } }
  `],
    standalone: false
})
export class ProductComponent implements OnInit, OnDestroy {
  product?: Product;
  variant?: ProductVariant;
  category?: Category;
  related: Product[] = [];
  loaded = false;
  readonly tabs = [
    { id: 'desc', label: 'Descriere' },
    { id: 'spec', label: 'Detalii tehnice' },
    { id: 'ship', label: 'Livrare și retur' },
  ] as const;
  tab: 'desc' | 'spec' | 'ship' = 'desc';
  private destroy$ = new Subject<void>();

  constructor(private route: ActivatedRoute, private router: Router, private catalog: CatalogService, private title: Title, private analytics: AnalyticsService) {}

  ngOnInit(): void {
    combineLatest([this.route.paramMap, this.route.queryParamMap])
      .pipe(
        switchMap(([pm, qm]) => {
          const v = qm.get('v');
          return this.catalog.getProductBySlug(pm.get('slug') ?? '').pipe(map(p => ({ p, v })));
        }),
        takeUntil(this.destroy$),
      )
      .subscribe(({ p, v }) => {
        const changed = p !== this.product;
        this.product = p;
        this.loaded = true;
        if (!p) {
          this.title.setTitle('Produs inexistent – ShopIeftin');
          return;
        }
        this.variant = findVariant(p, v);
        if (changed) {
          this.tab = 'desc';
          this.category = this.catalog.categoryById(p.categoryId);
          this.catalog.getRelated(p).subscribe(r => (this.related = r));
          this.title.setTitle(`${p.name} – ShopIeftin`);
          this.analytics.track(p.id, 'view');
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get colorNames(): string {
    return this.product?.variants.map(v => v.colorName + (v.stock > 0 ? '' : ' (epuizat)')).join(', ') ?? '';
  }

  /** Variant lives in the URL (?v=) so reload and shared links keep the selection. */
  selectVariant(v: ProductVariant): void {
    this.variant = v;
    this.router.navigate([], { relativeTo: this.route, queryParams: { v: v.id }, replaceUrl: true });
  }

  onTabKey(e: KeyboardEvent, i: number): void {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (i + d + this.tabs.length) % this.tabs.length;
    this.tab = this.tabs[next].id;
    (e.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLElement>('[role=tab]')[next]?.focus();
  }
}
