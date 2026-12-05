import { Component, ElementRef, HostListener, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { AccountService } from '../../core/account.service';
import { CartService, FREE_SHIPPING_THRESHOLD } from '../../core/cart.service';
import { CatalogService } from '../../core/catalog.service';
import { IMAGES } from '../../core/demo-data';
import { CompareService, WishlistService } from '../../core/id-list.service';
import { Category } from '../../core/models';
import { UiService } from '../../core/ui.service';

type Panel = 'cats' | 'shop' | null;

@Component({
    selector: 'app-header',
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.scss'],
    standalone: false
})
export class HeaderComponent implements OnInit {
  categories: Category[] = [];
  counts: Record<string, number> = {};
  panel: Panel = null;
  readonly freeShipping = FREE_SHIPPING_THRESHOLD;
  readonly megaImage = IMAGES.charger;
  private closeTimer?: ReturnType<typeof setTimeout>;

  constructor(
    private catalog: CatalogService,
    public cart: CartService,
    public wishlist: WishlistService,
    public compare: CompareService,
    public account: AccountService,
    public ui: UiService,
    private router: Router,
    private host: ElementRef<HTMLElement>,
  ) {}

  ngOnInit(): void {
    this.catalog.getCategories().subscribe(c => (this.categories = c));
    this.catalog.getCategoryCounts().subscribe(c => (this.counts = c));
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => (this.panel = null));
  }

  /** Mouse: open on hover with a small close delay so diagonal moves don't flicker. */
  hover(p: Panel): void {
    clearTimeout(this.closeTimer);
    if (p) this.panel = p;
    else this.closeTimer = setTimeout(() => (this.panel = null), 150);
  }

  toggle(p: Exclude<Panel, null>): void {
    clearTimeout(this.closeTimer);
    this.panel = this.panel === p ? null : p;
  }

  onPanelKey(e: KeyboardEvent, trigger: HTMLElement): void {
    if (e.key === 'Escape' && this.panel) {
      e.stopPropagation();
      this.panel = null;
      trigger.focus();
    }
  }

  onFocusOut(e: FocusEvent, container: HTMLElement): void {
    if (!container.contains(e.relatedTarget as Node | null)) this.panel = null;
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: Event): void {
    if (this.panel && !this.host.nativeElement.contains(e.target as Node)) this.panel = null;
  }
}
