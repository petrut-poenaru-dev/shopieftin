import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { CatalogService } from '../../core/catalog.service';
import { Category, Product, ProductVariant } from '../../core/models';
import { defaultVariant } from '../../core/product-utils';

interface Slide {
  eyebrow: string;
  title: string;
  text: string;
  product: Product;
  variant: ProductVariant;
}

const SLIDES: { productId: string; eyebrow: string; title: string; text: string }[] = [
  { productId: 'p9', eyebrow: 'Cadou de sărbători', title: 'Ceas cu cadran verde.', text: 'Cadran în formă de trifoi, ramă cu pietricele de cristal și brățară aurie. Un cadou elegant pentru ea.' },
  { productId: 'p7', eyebrow: 'Cadou de sărbători', title: 'Cercei cu cristale.', text: 'Un șir de pietre de cristal care urcă de-a lungul urechii. Strălucire discretă, de purtat zi de zi.' },
  { productId: 'p2', eyebrow: 'Încărcare rapidă', title: 'Încărcător 120W.', text: 'Cabluri USB Type-C retractabile, fără fire încurcate prin consolă. Încarci două telefoane deodată.' },
  { productId: 'p4', eyebrow: 'Vizibilitate iarna', title: 'Geamuri fără aburi.', text: 'Spray anti-aburire pentru parbriz, geamuri și oglinzi. Pornești la drum fără să aștepți.' },
  { productId: 'p3', eyebrow: 'Curățenie ușoară', title: 'Lavete din microfibră.', text: 'O rolă extra-large de lavete reutilizabile pentru bord, geamuri și caroserie.' },
];

@Component({
    selector: 'app-hero-slider',
    templateUrl: './hero-slider.component.html',
    styleUrls: ['./hero-slider.component.scss'],
    standalone: false
})
export class HeroSliderComponent implements OnInit, OnDestroy {
  slides: Slide[] = [];
  categories: Category[] = [];
  counts: Record<string, number> = {};
  index = 0;
  playing = true;
  private hovering = false;
  private timer?: ReturnType<typeof setInterval>;

  constructor(private catalog: CatalogService) {}

  ngOnInit(): void {
    this.slides = SLIDES.map(s => {
      const product = this.catalog.productById(s.productId)!;
      return { ...s, product, variant: defaultVariant(product) };
    }).filter(s => !!s.product);
    this.catalog.getCategories().subscribe(c => (this.categories = c));
    this.catalog.getCategoryCounts().subscribe(c => (this.counts = c));
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.playing = !reduced;
    this.start();
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }

  go(i: number): void {
    const n = this.slides.length;
    this.index = (i + n) % n;
    this.start();
  }

  togglePlay(): void {
    this.playing = !this.playing;
    this.start();
  }

  @HostListener('mouseenter') onEnter(): void { this.hovering = true; }
  @HostListener('mouseleave') onLeave(): void { this.hovering = false; }

  onKey(e: KeyboardEvent): void {
    if (e.key === 'ArrowRight') { e.preventDefault(); this.go(this.index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); this.go(this.index - 1); }
  }

  private start(): void {
    clearInterval(this.timer);
    if (!this.playing) return;
    this.timer = setInterval(() => {
      // Don't move while the user points at / works inside the slider.
      const focusInside = (document.activeElement as HTMLElement | null)?.closest?.('app-hero-slider');
      if (!this.hovering && !focusInside) this.index = (this.index + 1) % this.slides.length;
    }, 6500);
  }
}
