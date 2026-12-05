import { Component } from '@angular/core';
import { Observable, switchMap } from 'rxjs';
import { CartService } from '../core/cart.service';
import { CatalogService } from '../core/catalog.service';
import { COMPARE_MAX, CompareService, WishlistService } from '../core/id-list.service';
import { Product } from '../core/models';
import { defaultVariant, discountPercent, stockLabel } from '../core/product-utils';
import { UiService } from '../core/ui.service';

@Component({
    selector: 'app-wishlist',
    template: `
    <div class="page-head"><div class="container"><h1>Favorite</h1>
      <ol class="crumbs" aria-label="Breadcrumb"><li><a routerLink="/">Acasă</a></li><li aria-current="page">Favorite</li></ol></div></div>
    <div class="container section-sm">
      <ng-container *ngIf="products$ | async as products">
        <div class="empty" *ngIf="!products.length">
          <app-icon name="heart" size="48"></app-icon>
          <p>Nu ai încă produse favorite. Apasă pe inimioara de pe orice produs ca să-l salvezi aici.</p>
          <a class="btn" routerLink="/magazin">Descoperă produsele</a>
        </div>
        <ng-container *ngIf="products.length">
          <div class="bar"><span>{{ products.length }} produse salvate</span><button type="button" class="link-btn" (click)="wishlist.clear()">Golește lista</button></div>
          <div class="product-grid"><app-product-card *ngFor="let p of products" [product]="p"></app-product-card></div>
        </ng-container>
      </ng-container>
    </div>`,
    styles: [`
    .empty { text-align: center; padding: 50px 20px; color: var(--c-grey); display: flex; flex-direction: column; align-items: center; gap: 10px; }
    .empty p { color: var(--c-text); max-width: 420px; }
    .bar { display: flex; justify-content: space-between; margin-bottom: 20px; color: var(--c-muted); }
  `],
    standalone: false
})
export class WishlistComponent {
  readonly products$: Observable<Product[]>;

  constructor(public wishlist: WishlistService, catalog: CatalogService) {
    this.products$ = wishlist.list$.pipe(switchMap(ids => catalog.getProductsByIds(ids)));
  }
}

@Component({
    selector: 'app-compare',
    template: `
    <div class="page-head"><div class="container"><h1>Comparație produse</h1>
      <ol class="crumbs" aria-label="Breadcrumb"><li><a routerLink="/">Acasă</a></li><li aria-current="page">Comparație</li></ol></div></div>
    <div class="container section-sm">
      <ng-container *ngIf="products$ | async as products">
        <div class="empty" *ngIf="!products.length">
          <app-icon name="compare" size="48"></app-icon>
          <p>Nu ai adăugat produse la comparație. Poți compara până la {{ max }} produse.</p>
          <a class="btn" routerLink="/magazin">Mergi la magazin</a>
        </div>
        <div class="table-wrap" *ngIf="products.length" tabindex="0" aria-label="Tabel comparație, derulabil orizontal">
          <table>
            <caption class="sr-only">Comparație între {{ products.length }} produse</caption>
            <thead>
              <tr>
                <td></td>
                <th scope="col" *ngFor="let p of products">
                  <button type="button" class="rm" (click)="compare.remove(p.id)" [attr.aria-label]="'Elimină ' + p.name + ' din comparație'"><app-icon name="close" size="14"></app-icon> Elimină</button>
                  <a [routerLink]="['/produs', p.slug]"><img [src]="img(p) | photo: 300 : 330" alt="" width="150" height="165" /></a>
                  <a [routerLink]="['/produs', p.slug]" class="name">{{ p.name }}</a>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">Preț</th>
                <td *ngFor="let p of products"><span class="price"><del *ngIf="old(p)">{{ old(p) | lei }}</del> {{ price(p) | lei }}</span>
                  <span *ngIf="disc(p)" class="disc">-{{ disc(p) }}%</span></td></tr>
              <tr><th scope="row">Categorie</th><td *ngFor="let p of products">{{ categoryName(p) }}</td></tr>
              <tr><th scope="row">Specificații</th><td *ngFor="let p of products">
                <span class="spec" *ngFor="let s of p.specs"><strong>{{ s.label }}:</strong> {{ s.value }}</span></td></tr>
              <tr><th scope="row">Culori</th><td *ngFor="let p of products">
                <span class="sw" *ngFor="let v of p.variants" [style.background]="v.colorHex" [title]="v.colorName"></span>
                <span class="sr-only">{{ colors(p) }}</span></td></tr>
              <tr><th scope="row">Disponibilitate</th><td *ngFor="let p of products"><span class="stock {{ stock(p).level }}">{{ stock(p).text }}</span></td></tr>
              <tr><th scope="row">Evaluare</th><td *ngFor="let p of products">{{ p.rating ? (p.rating | number: '1.1-1') + ' / 5 (' + p.reviews + ')' : 'Fără recenzii încă' }}</td></tr>
              <tr><th scope="row"><span class="sr-only">Acțiuni</span></th>
                <td *ngFor="let p of products"><button type="button" class="btn btn-sm" (click)="add(p)" [disabled]="stock(p).level === 'out'">Adaugă în coș</button></td></tr>
            </tbody>
          </table>
        </div>
      </ng-container>
    </div>`,
    styles: [`
    .empty { text-align: center; padding: 50px 20px; color: var(--c-grey); display: flex; flex-direction: column; align-items: center; gap: 10px; }
    .empty p { color: var(--c-text); }
    .table-wrap { overflow-x: auto; }
    table { border-collapse: collapse; min-width: 100%; }
    th, td { border: 1px solid var(--c-line); padding: 12px 14px; text-align: left; vertical-align: top; min-width: 190px; font-size: 14px; }
    tbody th { background: var(--c-cream); min-width: 140px; width: 160px; position: sticky; left: 0; z-index: 1; }
    thead th { font-weight: 400; }
    thead img { width: 150px; height: 165px; object-fit: cover; margin: 6px 0 10px; background: var(--c-cream); }
    .name { font: 600 15px var(--font-head); display: block; } .name:hover { color: var(--c-olive); }
    .rm { border: 0; background: none; color: var(--c-muted); font-size: 13px; display: inline-flex; align-items: center; gap: 4px; padding: 0; }
    .rm:hover { color: var(--c-sale); }
    .disc { color: var(--c-sale); font-weight: 700; margin-left: 6px; }
    .spec { display: block; font-size: 14px; margin-bottom: 4px; }
  `],
    standalone: false
})
export class CompareComponent {
  readonly products$: Observable<Product[]>;
  readonly max = COMPARE_MAX;

  constructor(public compare: CompareService, private catalog: CatalogService, private cart: CartService, private ui: UiService) {
    this.products$ = compare.list$.pipe(switchMap(ids => catalog.getProductsByIds(ids)));
  }

  img = (p: Product) => defaultVariant(p).images[0];
  price = (p: Product) => defaultVariant(p).price;
  old = (p: Product) => defaultVariant(p).oldPrice;
  disc = (p: Product) => discountPercent(defaultVariant(p));
  stock = (p: Product) => stockLabel(defaultVariant(p));
  colors = (p: Product) => p.variants.map(v => v.colorName).join(', ');
  categoryName = (p: Product) => this.catalog.categoryById(p.categoryId)?.name ?? '';

  add(p: Product): void {
    if (p.variants.length > 1) {
      this.ui.openQuickView(p);
      return;
    }
    if (this.cart.add(p.id, defaultVariant(p).id, 1)) this.ui.openCart();
  }
}
