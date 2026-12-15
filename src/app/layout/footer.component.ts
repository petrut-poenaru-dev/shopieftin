import { Component, OnInit } from '@angular/core';
import { CatalogService } from '../core/catalog.service';
import { Category } from '../core/models';
import { COMPANY, COMPANY_ID_LINE } from '../core/company';

@Component({
    selector: 'app-footer',
    template: `
    <section class="perks" aria-label="Avantaje">
      <div class="container perks-in">
        <div class="perk"><app-icon name="truck" size="30"></app-icon><div><strong>Livrare prin curier</strong><span>19 lei transport, în toată țara</span></div></div>
        <div class="perk"><app-icon name="return" size="30"></app-icon><div><strong>Retur în 30 de zile</strong><span>simplu, fără întrebări</span></div></div>
        <div class="perk"><app-icon name="shield" size="30"></app-icon><div><strong>Garanție 2 ani</strong><span>la toate produsele</span></div></div>
        <div class="perk"><app-icon name="phone" size="30"></app-icon><div><strong>Suport clienți</strong><span>Luni–Vineri, 9:00–18:00</span></div></div>
      </div>
    </section>
    <footer class="footer">
      <div class="container cols">
        <div class="col about">
          <a routerLink="/" class="logo" aria-label="ShopIeftin – prima pagină"><img src="assets/logo.png" alt="" width="437" height="360" loading="lazy" /></a>
          <p>Produse utile la prețuri mici, alese să-ți ușureze viața de zi cu zi: pentru mașină, casă și cadouri.</p>
          <ul class="contact">
            <li *ngIf="company.address"><app-icon name="pin" size="16"></app-icon> {{ company.address }}</li>
            <li><app-icon name="phone" size="16"></app-icon> <a href="tel:+40757600008">0757 600 008</a></li>
            <li *ngIf="company.email"><app-icon name="mail" size="16"></app-icon> <a [href]="'mailto:' + company.email">{{ company.email }}</a></li>
          </ul>
        </div>
        <nav class="col" aria-label="Categorii">
          <h2>Categorii</h2>
          <ul><li *ngFor="let c of categories.slice(0, 6)"><a [routerLink]="['/magazin']" [queryParams]="{ cat: c.slug }">{{ c.name }}</a></li></ul>
        </nav>
        <nav class="col" aria-label="Ajutor">
          <h2>Ajutor</h2>
          <ul>
            <li><a routerLink="/contact">Contact</a></li>
            <li><a routerLink="/livrare">Livrare</a></li>
            <li><a routerLink="/retur">Retur și rambursare</a></li>
            <li><a routerLink="/cont">Contul meu</a></li>
            <li><a routerLink="/comparatie">Comparație produse</a></li>
          </ul>
        </nav>
        <nav class="col" aria-label="Informații legale">
          <h2>Legal</h2>
          <ul>
            <li><a routerLink="/termeni-si-conditii">Termeni și condiții</a></li>
            <li><a routerLink="/politica-de-confidentialitate">Politica de confidențialitate</a></li>
            <li><a routerLink="/formular-retragere">Formular de retragere</a></li>
            <li><a href="https://anpc.ro" target="_blank" rel="noopener">ANPC</a></li>
          </ul>
        </nav>
        <nav class="col" aria-label="Descoperă">
          <h2>Descoperă</h2>
          <ul>
            <li><a routerLink="/inspiratie">Sfaturi</a></li>
            <li><a [routerLink]="['/magazin']" [queryParams]="{ sort: 'newest' }">Noutăți</a></li>
            <li><a [routerLink]="['/magazin']" [queryParams]="{ reduceri: 1 }">Reduceri</a></li>
            <li><a routerLink="/favorite">Favorite</a></li>
          </ul>
        </nav>
      </div>
      <div class="container badges">
        <a href="https://anpc.ro/ce-este-sal/" target="_blank" rel="noopener" title="ANPC – Soluționarea alternativă a litigiilor">
          <img src="assets/legal/anpc-sal.png" alt="ANPC – Soluționarea alternativă a litigiilor" width="250" height="62" loading="lazy" />
        </a>
      </div>
      <div class="bottom">
        <div class="container bottom-in">
          <span>© {{ year }} ShopIeftin<ng-container *ngIf="idLine"> · {{ idLine }}</ng-container>. Toate drepturile rezervate.</span>
          <span class="note">Comenzile se fac pe WhatsApp, la 0757 600 008.</span>
        </div>
      </div>
    </footer>`,
    styles: [`
    .perks { border-top: 1px solid var(--c-line); }
    .perks-in { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; padding-top: 34px; padding-bottom: 34px; }
    .perk { display: flex; gap: 14px; align-items: center; color: var(--c-olive); }
    .perk div { display: flex; flex-direction: column; color: var(--c-text); line-height: 1.35; }
    .perk strong { font-family: var(--font-head); font-size: 15px; }
    .perk span { color: var(--c-muted); font-size: 14px; }
    .footer { background: var(--c-cream); }
    .cols { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1fr 1.2fr; gap: 30px; padding-top: 60px; padding-bottom: 40px; }
    .logo { display: inline-block; margin-bottom: 12px; }
    .logo img { display: block; height: 120px; width: auto; }
    .about p { color: var(--c-muted); max-width: 320px; }
    .contact li { display: flex; gap: 8px; align-items: center; margin-bottom: 8px; font-size: 14px; }
    h2 { font-size: 15px; text-transform: uppercase; margin-bottom: 18px; }
    .col li { margin-bottom: 9px; }
    .col a:hover { color: var(--c-olive); text-decoration: underline; }
    .badges { display: flex; flex-wrap: wrap; gap: 12px; padding-bottom: 24px; }
    .badges img { display: block; width: 250px; max-width: 100%; height: auto; }
    .bottom { border-top: 1px solid var(--c-line); font-size: 13px; color: var(--c-muted); }
    .bottom-in { display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding-top: 18px; padding-bottom: 18px; }
    @media (max-width: 1024px) { .perks-in { grid-template-columns: repeat(2, 1fr); } .cols { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 767px) { .perks-in { grid-template-columns: 1fr; gap: 16px; } .cols { grid-template-columns: 1fr 1fr; padding-top: 40px; } .about { grid-column: 1 / -1; } }
  `],
    standalone: false
})
export class FooterComponent implements OnInit {
  categories: Category[] = [];
  readonly year = new Date().getFullYear();
  readonly company = COMPANY;
  readonly idLine = COMPANY_ID_LINE;

  constructor(private catalog: CatalogService) {}

  ngOnInit(): void {
    this.catalog.getCategories().subscribe(c => (this.categories = c));
  }
}
