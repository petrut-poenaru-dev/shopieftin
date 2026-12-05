import { Component, OnInit } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { CartService } from '../../core/cart.service';
import { CatalogService, ProductTab } from '../../core/catalog.service';
import { IMAGES } from '../../core/demo-data';
import { Article, Category, Product, ProductVariant } from '../../core/models';
import { defaultVariant, discountPercent } from '../../core/product-utils';
import { StorageService } from '../../core/storage.service';
import { UiService } from '../../core/ui.service';

@Component({
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.scss'],
    standalone: false
})
export class HomeComponent implements OnInit {
  readonly tabs: { id: ProductTab; label: string }[] = [
    { id: 'bestsellers', label: 'Toate' },
    { id: 'featured', label: 'Recomandate' },
    { id: 'sale', label: 'Reduceri' },
  ];
  tab: ProductTab = 'bestsellers';
  tabProducts: Product[] = [];

  popular: Category[] = [];
  counts: Record<string, number> = {};
  articles: Article[] = [];

  spotlight?: Product;
  spotlightVariant?: ProductVariant;
  readonly spotlightImage = IMAGES.charger;
  readonly aboutImage = IMAGES.cloths;
  readonly aboutImage2 = IMAGES.ornament;

  email = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] });
  newsletterDone = false;

  constructor(private catalog: CatalogService, private cart: CartService, private ui: UiService, private storage: StorageService) {}

  ngOnInit(): void {
    this.catalog.getPopularCategories().subscribe(c => (this.popular = c));
    this.catalog.getCategoryCounts().subscribe(c => (this.counts = c));
    this.catalog.getArticles().subscribe(a => (this.articles = a.slice(0, 3)));
    this.selectTab(this.tab);
    this.catalog.getProductBySlug('incarcator-auto-retractabil-120w').subscribe(p => {
      this.spotlight = p;
      this.spotlightVariant = p && defaultVariant(p);
    });
  }

  selectTab(t: ProductTab): void {
    this.tab = t;
    this.catalog.getTab(t, 8).subscribe(p => (this.tabProducts = p));
  }

  onTabKey(e: KeyboardEvent, i: number): void {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (i + d + this.tabs.length) % this.tabs.length;
    this.selectTab(this.tabs[next].id);
    const list = (e.currentTarget as HTMLElement).parentElement;
    list?.querySelectorAll<HTMLElement>('[role=tab]')[next]?.focus();
  }

  get spotlightDiscount(): number {
    return this.spotlightVariant ? discountPercent(this.spotlightVariant) : 0;
  }

  buySpotlight(): void {
    if (!this.spotlight || !this.spotlightVariant) return;
    if (this.cart.add(this.spotlight.id, this.spotlightVariant.id, 1)) this.ui.openCart();
    else this.ui.toast('Produsul nu mai este în stoc.');
  }

  /** DEMO: no mailing-list backend – nothing is sent. */
  subscribe(): void {
    if (this.email.invalid) {
      this.email.markAsTouched();
      return;
    }
    const list = this.storage.get<string[]>('newsletter-demo', []);
    this.storage.set('newsletter-demo', [...new Set([...list, this.email.value])]);
    this.newsletterDone = true;
  }
}
