import { Component, OnInit } from '@angular/core';
import { CatalogService } from '../core/catalog.service';
import { CompareService, WishlistService } from '../core/id-list.service';
import { Category } from '../core/models';
import { UiService } from '../core/ui.service';

@Component({
    selector: 'app-mobile-menu',
    template: `
    <ng-container *ngIf="ui.menuOpen$ | async">
      <div class="backdrop" (click)="ui.closeMenu()"></div>
      <aside class="drawer left" role="dialog" aria-modal="true" aria-label="Meniu" appTrapFocus (escape)="ui.closeMenu()">
        <div class="tabs" role="tablist">
          <button type="button" role="tab" [attr.aria-selected]="tab === 'menu'" (click)="tab = 'menu'">Meniu</button>
          <button type="button" role="tab" [attr.aria-selected]="tab === 'cats'" (click)="tab = 'cats'">Categorii</button>
          <button type="button" class="icon-btn" (click)="ui.closeMenu()" aria-label="Închide meniul" data-autofocus><app-icon name="close"></app-icon></button>
        </div>
        <nav class="list" *ngIf="tab === 'menu'" aria-label="Meniu principal" (click)="onNav($event)">
          <a routerLink="/">Acasă</a>
          <a routerLink="/magazin">Magazin</a>
          <a [routerLink]="['/magazin']" [queryParams]="{ reduceri: 1 }">Reduceri</a>
          <a routerLink="/inspiratie">Sfaturi</a>
          <a routerLink="/favorite"><app-icon name="heart" size="18"></app-icon> Favorite <small>{{ wishlist.count$ | async }}</small></a>
          <a routerLink="/comparatie"><app-icon name="compare" size="18"></app-icon> Comparație <small>{{ compare.count$ | async }}</small></a>
          <a routerLink="/cont"><app-icon name="user" size="18"></app-icon> Contul meu</a>
          <a routerLink="/livrare">Livrare</a>
          <a routerLink="/retur">Retur</a>
          <a routerLink="/contact">Contact</a>
        </nav>
        <nav class="list" *ngIf="tab === 'cats'" aria-label="Categorii" (click)="onNav($event)">
          <a *ngFor="let c of categories" [routerLink]="['/magazin']" [queryParams]="{ cat: c.slug }">
            <app-icon [name]="c.icon" size="20"></app-icon> {{ c.name }} <small>{{ counts[c.id] || 0 }}</small>
          </a>
        </nav>
      </aside>
    </ng-container>`,
    styles: [`
    .tabs { display: flex; align-items: stretch; border-bottom: 1px solid var(--c-line); }
    .tabs [role=tab] { flex: 1; border: 0; background: var(--c-cream); font: 600 13px var(--font-head); text-transform: uppercase; padding: 16px 0;
      border-bottom: 2px solid transparent; }
    .tabs [role=tab][aria-selected=true] { background: #fff; border-bottom-color: var(--c-olive); }
    .tabs .icon-btn { width: 52px; height: auto; border-radius: 0; }
    .list { overflow: auto; flex: 1; }
    .list a { display: flex; align-items: center; gap: 10px; padding: 0 20px; min-height: 50px; border-bottom: 1px solid var(--c-line);
      font: 600 14px var(--font-head); text-transform: uppercase; }
    .list a:hover { background: var(--c-cream); color: var(--c-olive); }
    .list small { margin-left: auto; color: var(--c-muted); font-weight: 400; }
  `],
    standalone: false
})
export class MobileMenuComponent implements OnInit {
  tab: 'menu' | 'cats' = 'menu';
  categories: Category[] = [];
  counts: Record<string, number> = {};

  constructor(public ui: UiService, private catalog: CatalogService, public wishlist: WishlistService, public compare: CompareService) {}

  ngOnInit(): void {
    this.catalog.getCategories().subscribe(c => (this.categories = c));
    this.catalog.getCategoryCounts().subscribe(c => (this.counts = c));
  }

  onNav(e: Event): void {
    if ((e.target as HTMLElement).closest('a')) this.ui.closeMenu();
  }
}
