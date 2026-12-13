import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { COMPANY, COMPANY_ID_LINE } from '../core/company';

type LegalPage = 'termeni' | 'confidentialitate' | 'retragere';

/** Termeni și condiții / Politica de confidențialitate / Formular de retragere – alese prin route data `page`. */
@Component({
    selector: 'app-legal-page',
    template: `
    <div class="page-head"><div class="container"><h1>{{ titles[page] }}</h1>
      <ol class="crumbs" aria-label="Breadcrumb"><li><a routerLink="/">Acasă</a></li><li aria-current="page">{{ titles[page] }}</li></ol></div></div>
    <div class="container section-sm prose" [ngSwitch]="page">

      <!-- ================= TERMENI ȘI CONDIȚII ================= -->
      <ng-container *ngSwitchCase="'termeni'">
        <p class="upd">Ultima actualizare: {{ c.updated }}</p>

        <h2>1. Cine suntem</h2>
        <p>Site-ul {{ c.site }} este administrat de <strong>{{ seller }}</strong> („Vânzătorul”).
          Ne poți contacta la telefon / WhatsApp <a [href]="'tel:' + tel">{{ c.phone }}</a><ng-container *ngIf="c.email"> sau pe e-mail, la <a [href]="'mailto:' + c.email">{{ c.email }}</a></ng-container>.</p>
        <p>Folosind site-ul și plasând o comandă, confirmi că ai citit și accepți acești termeni. Ei se aplică
          împreună cu legislația română privind protecția consumatorilor, în special OUG 34/2014 privind drepturile
          consumatorilor în contractele încheiate cu profesioniștii și OUG 140/2021 privind vânzarea de bunuri.</p>

        <h2>2. Produse și prețuri</h2>
        <ul class="bul">
          <li>Prețurile sunt afișate în lei (RON) și includ TVA, acolo unde este cazul. Costul livrării este afișat separat, înainte de trimiterea comenzii.</li>
          <li>Când un produs este afișat cu reducere, prețul tăiat este cel mai mic preț practicat de noi pentru acel produs în ultimele 30 de zile înainte de reducere.</li>
          <li>Fotografiile au rol de prezentare; pot exista mici diferențe de nuanță față de produsul real, din cauza setărilor ecranului.</li>
          <li>Ne rezervăm dreptul de a corecta erorile evidente de preț sau de descriere. Dacă o astfel de eroare afectează comanda ta, te anunțăm înainte de expediere și poți renunța la comandă fără niciun cost.</li>
        </ul>

        <h2>3. Plasarea comenzii și încheierea contractului</h2>
        <ul class="bul">
          <li>Comenzile se plasează pe WhatsApp, la {{ c.phone }}: adaugi produsele în coș, completezi datele de livrare, iar site-ul deschide WhatsApp cu comanda deja scrisă. Comanda ajunge la noi doar după ce apeși „Trimite”.</li>
          <li>Contractul se consideră încheiat în momentul în care îți confirmăm comanda pe WhatsApp, cu produsele, prețul total, costul livrării și modalitatea de plată.</li>
          <li>Putem refuza sau anula o comandă dacă produsul nu mai este în stoc, dacă datele de livrare sunt incomplete sau incorecte ori în caz de suspiciune de fraudă. Dacă ai plătit deja, îți returnăm integral suma.</li>
        </ul>

        <h2>4. Plata</h2>
        <p>Modalitatea de plată (de exemplu, plata la livrare, ramburs, către curier) se stabilește și se confirmă pe WhatsApp, înainte de expediere.
          Nu colectăm și nu stocăm pe site date de card.</p>

        <h2>5. Livrarea</h2>
        <ul class="bul">
          <li>Livrăm prin curier, pe teritoriul României, de regulă în 3–7 zile lucrătoare de la confirmarea comenzii, pentru produsele aflate în stoc. Termenul maxim de livrare este de 30 de zile.</li>
          <li>Costul transportului este de 19 lei pe comandă și este afișat la produs, în coș și în mesajul comenzii.</li>
          <li>Riscul de pierdere sau deteriorare a produselor trece asupra ta în momentul în care tu (sau o persoană desemnată de tine) intri în posesia lor. Te rugăm să verifici coletul la primire.</li>
        </ul>
        <p>Detalii pe pagina <a routerLink="/livrare">Livrare</a>.</p>

        <h2>6. Dreptul de retragere (retur)</h2>
        <p>Ai dreptul să te retragi din contract, fără să justifici decizia și fără penalități, în termen de <strong>30 de zile</strong>
          de la data la care tu sau o persoană desemnată de tine intrați în posesia produselor (legea prevede minimum 14 zile; noi îți oferim 30).</p>
        <ul class="bul">
          <li>Ca să îți exerciți dreptul, trimite-ne o declarație clară (pe WhatsApp sau pe e-mail) înainte de expirarea termenului. Poți folosi <a routerLink="/formular-retragere">formularul de retragere</a>, dar nu este obligatoriu.</li>
          <li>Trimite sau predă produsele în cel mult 14 zile de la data la care ne-ai comunicat retragerea. Costul direct al returnării produselor este suportat de tine, cu excepția cazului în care produsul este neconform sau greșit livrat.</li>
          <li>Îți rambursăm toate sumele primite, inclusiv costul livrării inițiale (cu excepția costurilor suplimentare dacă ai ales o livrare mai scumpă decât cea standard), în cel mult <strong>14 zile</strong> de la data la care ne-ai informat despre retragere. Putem amâna rambursarea până primim produsele înapoi sau până ne trimiți dovada expedierii lor, oricare dintre aceste date este prima.</li>
          <li>Rambursarea se face prin aceeași modalitate de plată pe care ai folosit-o, cu excepția cazului în care convenim altfel; nu vei suporta comisioane pentru rambursare.</li>
          <li>Răspunzi doar pentru diminuarea valorii produselor rezultată din manipularea lor în alt mod decât cel necesar pentru a le verifica natura, caracteristicile și funcționarea.</li>
        </ul>
        <p><strong>Excepții (art. 16 OUG 34/2014):</strong> dreptul de retragere nu se aplică produselor sigilate care nu pot fi returnate din motive de protecție a sănătății sau de igienă și care au fost desigilate după livrare (de exemplu, cercei pentru urechi perforate sau articole de lenjerie/șosete desigilate), precum și produselor care, după livrare, s-au amestecat inseparabil cu alte elemente.</p>
        <p>Detalii pe pagina <a routerLink="/retur">Retur și rambursare</a>.</p>

        <h2>7. Garanția de conformitate</h2>
        <p>Toate produsele beneficiază de garanția legală de conformitate de <strong>2 ani</strong> de la livrare, conform OUG 140/2021.
          Dacă un produs nu este conform (este defect, nu corespunde descrierii etc.), ai dreptul, gratuit, la repararea sau înlocuirea lui,
          iar dacă acestea nu sunt posibile sau nu se fac într-un termen rezonabil, la reducerea prețului sau la rezilierea contractului și rambursarea sumei.
          Pentru a semnala o neconformitate, scrie-ne pe WhatsApp sau pe e-mail, cu numărul comenzii și o descriere (ideal și o fotografie).</p>

        <h2>8. Datele personale</h2>
        <p>Prelucrăm datele tale doar pentru a procesa și livra comanda și pentru obligațiile legale. Detalii în
          <a routerLink="/politica-de-confidentialitate">Politica de confidențialitate</a>.</p>

        <h2>9. Proprietate intelectuală</h2>
        <p>Conținutul site-ului (texte, imagini, elemente grafice, logo) aparține Vânzătorului sau este folosit cu acordul titularilor și nu poate fi copiat sau folosit în scop comercial fără acordul nostru scris.</p>

        <h2>10. Răspundere</h2>
        <p>Nu răspundem pentru întârzieri sau neexecutări cauzate de forță majoră ori de fapte ale terților (de exemplu, întârzieri ale curierului), dar te vom ține la curent și te vom ajuta să rezolvi situația. Aceste limitări nu îți restrâng în niciun fel drepturile legale de consumator.</p>

        <h2>11. Reclamații și soluționarea litigiilor</h2>
        <p>Pentru orice nemulțumire, contactează-ne mai întâi la {{ c.phone }} (telefon / WhatsApp)<ng-container *ngIf="c.email"> sau la {{ c.email }}</ng-container>; răspundem în cel mult 30 de zile.
          Dacă nu ajungem la o înțelegere, te poți adresa:</p>
        <ul class="bul">
          <li>Autorității Naționale pentru Protecția Consumatorilor (ANPC) – <a href="https://anpc.ro" target="_blank" rel="noopener">anpc.ro</a>, Bd. Aviatorilor nr. 72, sector 1, București, tel. 021 9551;</li>
          <li>procedurii de <a href="https://anpc.ro/ce-este-sal/" target="_blank" rel="noopener">Soluționare Alternativă a Litigiilor (SAL)</a>, conform OG 38/2015;</li>
          <li>instanțelor judecătorești competente din România.</li>
        </ul>

        <h2>12. Modificări</h2>
        <p>Putem actualiza acești termeni; versiunea aplicabilă unei comenzi este cea afișată pe site la data plasării ei.</p>
      </ng-container>

      <!-- ================= CONFIDENȚIALITATE ================= -->
      <ng-container *ngSwitchCase="'confidentialitate'">
        <p class="upd">Ultima actualizare: {{ c.updated }}</p>
        <p>Această politică explică ce date personale prelucrăm, de ce și ce drepturi ai, conform Regulamentului (UE) 2016/679 (GDPR) și Legii 190/2018.</p>

        <h2>1. Operatorul de date</h2>
        <p><strong>{{ seller }}</strong>.
          Contact pentru protecția datelor: telefon / WhatsApp {{ c.phone }}<ng-container *ngIf="c.email">, e-mail <a [href]="'mailto:' + c.email">{{ c.email }}</a></ng-container>.</p>

        <h2>2. Ce date prelucrăm și de ce</h2>
        <ul class="bul">
          <li><strong>Date pentru comandă</strong> – nume, telefon, adresă de livrare, observații și produsele comandate. Le folosim pentru confirmarea, livrarea și facturarea comenzii (temei: executarea contractului, art. 6 alin. 1 lit. b GDPR) și pentru obligațiile fiscale și contabile (art. 6 alin. 1 lit. c).</li>
          <li><strong>Mesaje</strong> – conversațiile pe WhatsApp sau pe e-mail, ca să îți răspundem la întrebări, reclamații sau cereri de retur.</li>
          <li><strong>Statistici anonime</strong> – numărăm vizualizările, click-urile și adăugările în coș pe produs, cu un identificator aleator valabil doar cât timp e deschis tab-ul. Nu folosim aceste date pentru a te identifica (temei: interesul nostru legitim de a înțelege ce produse interesează).</li>
          <li><strong>Date salvate în browser</strong> – coșul, favoritele și lista de comparație sunt păstrate doar în browserul tău (localStorage), nu pe serverele noastre. Le poți șterge oricând din setările browserului.</li>
        </ul>
        <p>Site-ul nu folosește cookie-uri de marketing sau de urmărire.</p>

        <h2>3. Cui transmitem datele</h2>
        <ul class="bul">
          <li>firmei de curierat, pentru livrare (nume, telefon, adresă);</li>
          <li>WhatsApp (Meta Platforms Ireland Ltd.), prin care se transmite comanda – vezi și politica de confidențialitate WhatsApp;</li>
          <li>furnizorilor de găzduire și bază de date care ne prestează servicii (doar pentru statisticile anonime);</li>
          <li>contabilului și autorităților, atunci când legea o cere.</li>
        </ul>
        <p>Nu vindem și nu închiriem datele tale.</p>

        <h2>4. Cât timp le păstrăm</h2>
        <p>Datele comenzii, cât este necesar pentru livrare, retur și garanție (minimum 2 ani), iar documentele financiar-contabile, 5 ani, cum cere legea. Mesajele, cât timp sunt necesare pentru a rezolva solicitarea.</p>

        <h2>5. Drepturile tale</h2>
        <p>Ai dreptul de acces, rectificare, ștergere, restricționare a prelucrării, portabilitate și opoziție, precum și dreptul de a nu face obiectul unei decizii automate.
          Pentru a le exercita, scrie-ne pe WhatsApp, la {{ c.phone }}<ng-container *ngIf="c.email">, sau pe e-mail, la {{ c.email }}</ng-container>; îți răspundem în cel mult o lună.
          Ai și dreptul de a depune plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal (ANSPDCP) – <a href="https://www.dataprotection.ro" target="_blank" rel="noopener">dataprotection.ro</a>.</p>

        <h2>6. Securitate</h2>
        <p>Luăm măsuri tehnice și organizatorice rezonabile pentru a proteja datele (conexiune HTTPS, acces limitat la date).</p>
      </ng-container>

      <!-- ================= FORMULAR DE RETRAGERE ================= -->
      <ng-container *ngSwitchCase="'retragere'">
        <p>Completează și trimite acest formular doar dacă dorești să te retragi din contract. Ni-l poți trimite pe WhatsApp, la
          <a [href]="'tel:' + tel">{{ c.phone }}</a><ng-container *ngIf="c.email">, sau pe e-mail, la <a [href]="'mailto:' + c.email">{{ c.email }}</a></ng-container>.
          Poți folosi și orice altă declarație clară; formularul nu este obligatoriu.</p>
        <div class="form-model">
          <p>Către: <strong>{{ seller }}</strong>, tel. / WhatsApp {{ c.phone }}<ng-container *ngIf="c.email">, e-mail {{ c.email }}</ng-container></p>
          <p>Vă informez prin prezenta cu privire la retragerea mea din contractul referitor la vânzarea următoarelor produse:</p>
          <p class="line">.................................................................................................</p>
          <p>Comandate la data / primite la data: ..................................................</p>
          <p>Număr comandă: ..................................................</p>
          <p>Numele consumatorului: ..................................................</p>
          <p>Adresa consumatorului: ..................................................</p>
          <p>IBAN pentru rambursare (dacă este cazul): ..................................................</p>
          <p>Semnătura (doar dacă formularul este trimis pe hârtie): ..................................................</p>
          <p>Data: ..................................................</p>
        </div>
        <button type="button" class="btn btn-outline" (click)="print()">Printează formularul</button>
        <p class="hint">Model conform Anexei nr. 1 la OUG 34/2014. Detalii despre retur în <a routerLink="/termeni-si-conditii">Termeni și condiții</a>.</p>
      </ng-container>
    </div>`,
    styles: [`
    .prose { max-width: 900px; }
    .prose h2 { font-size: 20px; margin-top: 26px; }
    .prose a { color: var(--c-olive); text-decoration: underline; }
    .upd { color: var(--c-muted); font-size: 14px; }
    .bul { list-style: disc; padding-left: 20px; margin-bottom: 16px; } .bul li { margin-bottom: 8px; }
    .form-model { border: 1px dashed var(--c-line); background: var(--c-cream); padding: 24px; margin: 20px 0; }
    .form-model p { margin: 0 0 14px; overflow-wrap: anywhere; }
    .hint { color: var(--c-muted); font-size: 14px; margin-top: 16px; }
  `],
    standalone: false
})
export class LegalPageComponent {
  page: LegalPage = 'termeni';
  readonly c = COMPANY;
  /** Datele firmei completate în core/company.ts; până atunci, numele magazinului. */
  readonly seller = COMPANY_ID_LINE || COMPANY.site;
  readonly tel = '+4' + COMPANY.phone.replace(/\s/g, '');
  readonly titles: Record<LegalPage, string> = {
    termeni: 'Termeni și condiții',
    confidentialitate: 'Politica de confidențialitate',
    retragere: 'Formular de retragere',
  };

  constructor(route: ActivatedRoute) {
    route.data.subscribe(d => (this.page = d['page'] ?? 'termeni'));
  }

  print(): void {
    window.print();
  }
}
