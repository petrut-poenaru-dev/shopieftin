import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Observable, map, switchMap } from 'rxjs';
import { AccountService } from '../core/account.service';
import { CatalogService } from '../core/catalog.service';
import { COMPANY, COMPANY_ID_LINE } from '../core/company';
import { Article } from '../core/models';

/** Contact / Livrare / Retur – static content chosen by route data `page`. */
@Component({
    selector: 'app-info-page',
    template: `
    <ng-container [ngSwitch]="page">
      <div class="page-head"><div class="container"><h1>{{ titles[page] }}</h1>
        <ol class="crumbs" aria-label="Breadcrumb"><li><a routerLink="/">Acasă</a></li><li aria-current="page">{{ titles[page] }}</li></ol></div></div>
      <div class="container section-sm prose">
        <ng-container *ngSwitchCase="'livrare'">
          <h2>Termene și costuri</h2>
          <ul class="bul">
            <li>Livrare prin curier în 3–7 zile lucrătoare pentru produsele aflate în stoc.</li>
            <li>Livrare gratuită pentru comenzile de peste 200 lei; sub acest prag costul este de 19 lei.</li>
            <li>Comenzile se plasează pe WhatsApp, la <a href="https://wa.me/40757600008" target="_blank" rel="noopener">0757 600 008</a>. Acolo îți confirmăm comanda și modalitatea de plată.</li>
          </ul>
          <h2>Urmărirea comenzii</h2>
          <p>După expediere îți trimitem pe WhatsApp numărul AWB, ca să poți urmări coletul.</p>
          <p>Condițiile complete sunt în <a routerLink="/termeni-si-conditii">Termeni și condiții</a>.</p>
        </ng-container>
        <ng-container *ngSwitchCase="'retur'">
          <h2>Retur în 30 de zile</h2>
          <p>Te poți răzgândi fără să ne explici motivul: ai la dispoziție 30 de zile de la primirea produsului ca să ne anunți că vrei să-l returnezi.</p>
          <ol class="bul num">
            <li>Anunță-ne pe WhatsApp, la <a href="https://wa.me/40757600008" target="_blank" rel="noopener">0757 600 008</a>, <ng-container *ngIf="email">sau pe e-mail, la {{ email }}, </ng-container>cu numărul comenzii. Poți folosi <a routerLink="/formular-retragere">formularul de retragere</a>, dar nu e obligatoriu.</li>
            <li>Trimite produsul înapoi în cel mult 14 zile de la data la care ne-ai anunțat. Costul transportului pentru retur este suportat de tine, cu excepția produselor defecte sau livrate greșit.</li>
            <li>Îți rambursăm toți banii, inclusiv livrarea standard, în cel mult 14 zile de la data la care ne-ai anunțat retragerea. Putem amâna plata până primim produsul sau dovada că l-ai expediat.</li>
          </ol>
          <p>Nu se pot returna produsele sigilate din motive de igienă (de exemplu, cercei sau șosete) dacă au fost desigilate după livrare.
            Produsele defecte sau neconforme sunt acoperite de garanția legală de 2 ani. Toate detaliile sunt în <a routerLink="/termeni-si-conditii">Termeni și condiții</a>.</p>
        </ng-container>
        <ng-container *ngSwitchDefault>
          <div class="contact">
            <div>
              <h2>Date de contact</h2>
              <p *ngIf="company.address"><app-icon name="pin" size="16"></app-icon> {{ company.address }}</p>
              <p *ngIf="idLine">{{ idLine }}</p>
              <p><app-icon name="phone" size="16"></app-icon> <a href="tel:+40757600008">0757 600 008</a></p>
              <p><app-icon name="chat" size="16"></app-icon> <a href="https://wa.me/40757600008" target="_blank" rel="noopener">Scrie-ne pe WhatsApp</a></p>
              <p *ngIf="email"><app-icon name="mail" size="16"></app-icon> <a [href]="'mailto:' + email">{{ email }}</a></p>
              <p>Luni–Vineri 9:00–18:00, Sâmbătă 10:00–14:00</p>
            </div>
            <form [formGroup]="f" (ngSubmit)="send()" novalidate *ngIf="!sent; else ok">
              <h2>Trimite-ne un mesaj</h2>
              <p class="demo-note" role="note">Formular demonstrativ – mesajul nu este trimis nicăieri.</p>
              <label class="field"><span>Nume *</span><input class="input" formControlName="name" autocomplete="name" [attr.aria-invalid]="f.controls.name.invalid && f.controls.name.touched" />
                <small class="err" *ngIf="f.controls.name.invalid && f.controls.name.touched">Completează numele.</small></label>
              <label class="field"><span>E-mail *</span><input class="input" type="email" formControlName="email" autocomplete="email" [attr.aria-invalid]="f.controls.email.invalid && f.controls.email.touched" />
                <small class="err" *ngIf="f.controls.email.invalid && f.controls.email.touched">Introdu un e-mail valid.</small></label>
              <label class="field"><span>Mesaj *</span><textarea class="input" formControlName="message" [attr.aria-invalid]="f.controls.message.invalid && f.controls.message.touched"></textarea>
                <small class="err" *ngIf="f.controls.message.invalid && f.controls.message.touched">Scrie un mesaj.</small></label>
              <button class="btn" type="submit">Trimite (simulare)</button>
            </form>
            <ng-template #ok><p role="status" class="ok"><app-icon name="check"></app-icon> Mulțumim! (Simulare – mesajul nu a fost trimis.)</p></ng-template>
          </div>
        </ng-container>
      </div>
    </ng-container>`,
    styles: [`
    .prose { max-width: 900px; }
    .prose h2 { font-size: 20px; margin-top: 10px; }
    .bul { list-style: disc; padding-left: 20px; margin-bottom: 20px; } .bul li { margin-bottom: 6px; } .num { list-style: decimal; }
    .contact { display: grid; grid-template-columns: 1fr 1.3fr; gap: 50px; }
    .contact p { display: flex; gap: 8px; align-items: center; }
    .err { color: var(--c-sale); font-size: 13px; }
    .ok { color: var(--c-olive); font-weight: 600; display: flex; gap: 8px; }
    @media (max-width: 767px) { .contact { grid-template-columns: 1fr; gap: 20px; } }
  `],
    standalone: false
})
export class InfoPageComponent {
  page: 'contact' | 'livrare' | 'retur' = 'contact';
  sent = false;
  readonly company = COMPANY;
  readonly idLine = COMPANY_ID_LINE;
  readonly email = COMPANY.email;
  readonly titles: Record<string, string> = { contact: 'Contact', livrare: 'Livrare', retur: 'Retur și rambursare' };
  readonly f = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    message: ['', Validators.required],
  });

  constructor(route: ActivatedRoute, private fb: FormBuilder) {
    route.data.subscribe(d => (this.page = d['page'] ?? 'contact'));
  }

  send(): void {
    if (this.f.invalid) {
      this.f.markAllAsTouched();
      return;
    }
    this.sent = true;
  }
}

@Component({
    selector: 'app-account',
    template: `
    <div class="page-head"><div class="container"><h1>Contul meu</h1>
      <ol class="crumbs" aria-label="Breadcrumb"><li><a routerLink="/">Acasă</a></li><li aria-current="page">Cont</li></ol></div></div>
    <div class="container section-sm narrow">
      <p class="demo-note" role="note">Autentificare demonstrativă: nu există server de conturi. Numele și e-mailul sunt păstrate doar în acest browser.</p>
      <ng-container *ngIf="account.user$ | async as user; else login">
        <h2>Bun venit, {{ user.name }}!</h2>
        <p>E-mail: {{ user.email }}</p>
        <div class="links">
          <a class="btn btn-outline" routerLink="/favorite">Favorite</a>
          <a class="btn btn-outline" routerLink="/comparatie">Comparație</a>
          <a class="btn btn-outline" routerLink="/cos">Coș</a>
          <button type="button" class="btn btn-dark" (click)="account.signOut()">Deconectare</button>
        </div>
      </ng-container>
      <ng-template #login>
        <form [formGroup]="f" (ngSubmit)="submit()" novalidate>
          <h2>Autentificare</h2>
          <label class="field"><span>Nume *</span><input class="input" formControlName="name" autocomplete="name" [attr.aria-invalid]="f.controls.name.invalid && f.controls.name.touched" />
            <small class="err" *ngIf="f.controls.name.invalid && f.controls.name.touched">Completează numele.</small></label>
          <label class="field"><span>E-mail *</span><input class="input" type="email" formControlName="email" autocomplete="email" [attr.aria-invalid]="f.controls.email.invalid && f.controls.email.touched" />
            <small class="err" *ngIf="f.controls.email.invalid && f.controls.email.touched">Introdu un e-mail valid.</small></label>
          <button class="btn" type="submit">Intră în cont (demo)</button>
        </form>
      </ng-template>
    </div>`,
    styles: [`.narrow { max-width: 560px; } .links { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; } .err { color: var(--c-sale); font-size: 13px; }`],
    standalone: false
})
export class AccountComponent {
  readonly f = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
  });

  constructor(public account: AccountService, private fb: FormBuilder) {}

  submit(): void {
    if (this.f.invalid) {
      this.f.markAllAsTouched();
      return;
    }
    this.account.signIn(this.f.getRawValue());
  }
}

@Component({
    selector: 'app-articles',
    template: `
    <div class="page-head"><div class="container"><h1>Sfaturi</h1>
      <ol class="crumbs" aria-label="Breadcrumb"><li><a routerLink="/">Acasă</a></li><li aria-current="page">Sfaturi</li></ol></div></div>
    <div class="container section-sm list">
      <article *ngFor="let a of articles$ | async">
        <a [routerLink]="['/inspiratie', a.slug]" tabindex="-1" aria-hidden="true"><img [src]="a.image | photo: 760 : 480" alt="" width="760" height="480" loading="lazy" /></a>
        <small>{{ a.category }} · {{ a.date | date: 'd MMMM y' }}</small>
        <h2><a [routerLink]="['/inspiratie', a.slug]">{{ a.title }}</a></h2>
        <p>{{ a.excerpt }}</p>
      </article>
    </div>`,
    styles: [`
    .list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px; }
    img { width: 100%; aspect-ratio: 760/480; object-fit: cover; margin-bottom: 12px; }
    small { color: var(--c-olive); font-weight: 700; text-transform: uppercase; font-size: 12px; }
    h2 { font-size: 19px; margin: 6px 0; } h2 a:hover { color: var(--c-olive); } p { color: var(--c-muted); }
    @media (max-width: 900px) { .list { grid-template-columns: 1fr; } }
  `],
    standalone: false
})
export class ArticlesComponent {
  readonly articles$: Observable<Article[]>;
  constructor(catalog: CatalogService) {
    this.articles$ = catalog.getArticles();
  }
}

@Component({
    selector: 'app-article',
    template: `
    <ng-container *ngIf="article$ | async as a; else nf">
      <div class="page-head"><div class="container"><h1>{{ a.title }}</h1>
        <ol class="crumbs" aria-label="Breadcrumb"><li><a routerLink="/">Acasă</a></li><li><a routerLink="/inspiratie">Sfaturi</a></li><li aria-current="page">{{ a.category }}</li></ol></div></div>
      <article class="container section-sm body">
        <img [src]="a.image | photo: 1200 : 640" alt="" width="1200" height="640" />
        <p class="meta">{{ a.category }} · {{ a.date | date: 'd MMMM y' }}</p>
        <p class="lead">{{ a.excerpt }}</p>
        <p *ngFor="let para of a.body">{{ para }}</p>
        <a class="btn" routerLink="/magazin">Descoperă produsele</a>
      </article>
    </ng-container>
    <ng-template #nf><div class="container section"><h1>Articolul nu a fost găsit</h1><a class="btn" routerLink="/inspiratie">Toate articolele</a></div></ng-template>`,
    styles: [`.body { max-width: 820px; } img { width: 100%; height: auto; margin-bottom: 20px; } .meta { color: var(--c-olive); font-weight: 700; }
    .lead { font-size: 18px; } p { color: #4a4844; }`],
    standalone: false
})
export class ArticleComponent {
  readonly article$: Observable<Article | undefined>;
  constructor(route: ActivatedRoute, catalog: CatalogService) {
    this.article$ = route.paramMap.pipe(map(p => p.get('slug') ?? ''), switchMap(s => catalog.getArticle(s)));
  }
}

@Component({
    selector: 'app-not-found',
    template: `<div class="container section" style="text-align:center"><h1>Pagina nu a fost găsită</h1><p>Linkul poate fi greșit sau pagina a fost mutată.</p><a class="btn" routerLink="/">Prima pagină</a></div>`,
    standalone: false
})
export class NotFoundComponent implements OnInit {
  ngOnInit(): void {}
}
