import { Component, Input, OnChanges } from '@angular/core';

/** Product gallery: images, plus an optional video shown as the last slide. */
@Component({
    selector: 'app-gallery',
    template: `
    <div class="gallery">
      <div class="main">
        <img *ngIf="!onVideo" [src]="images[index] | photo: 1000 : 1100" [alt]="alt" width="1000" height="1100" />
        <video *ngIf="onVideo" [src]="video" [attr.poster]="images[0] || null" controls playsinline preload="metadata"
          [attr.aria-label]="'Videoclip de prezentare: ' + alt"></video>
        <ng-container *ngIf="count > 1">
          <button type="button" class="nav prev" (click)="go(-1)" aria-label="Elementul anterior"><app-icon name="chevron-left"></app-icon></button>
          <button type="button" class="nav next" (click)="go(1)" aria-label="Elementul următor"><app-icon name="chevron-right"></app-icon></button>
        </ng-container>
      </div>
      <div class="thumbs" *ngIf="count > 1">
        <button type="button" *ngFor="let img of images; let i = index" [class.on]="i === index" (click)="index = i"
          [attr.aria-label]="'Imaginea ' + (i + 1) + ' din ' + images.length" [attr.aria-current]="i === index">
          <img [src]="img | photo: 160 : 176" alt="" width="160" height="176" loading="lazy" />
        </button>
        <button type="button" *ngIf="video" class="vid" [class.on]="onVideo" (click)="index = images.length"
          aria-label="Videoclip de prezentare" [attr.aria-current]="onVideo">
          <img *ngIf="images[0]" [src]="images[0] | photo: 160 : 176" alt="" width="160" height="176" loading="lazy" />
          <span class="play" aria-hidden="true">▶</span>
        </button>
      </div>
    </div>`,
    styles: [`
    .main { position: relative; background: var(--c-cream); aspect-ratio: 1000/1100; overflow: hidden; border-radius: var(--radius); }
    .main img { width: 100%; height: 100%; object-fit: cover; }
    .main video { width: 100%; height: 100%; object-fit: contain; background: #000; display: block; }
    .nav { position: absolute; top: 50%; transform: translateY(-50%); width: 42px; height: 42px; border: 0; border-radius: 50%;
      background: rgba(255,255,255,.9); display: grid; place-items: center; box-shadow: 0 1px 6px rgba(0,0,0,.12); }
    .nav:hover { color: var(--c-olive); }
    .prev { left: 12px; } .next { right: 12px; }
    .thumbs { display: flex; gap: 10px; margin-top: 10px; }
    .thumbs button { position: relative; width: 80px; padding: 0; border: 2px solid transparent; background: var(--c-cream); opacity: .75;
      border-radius: var(--radius); overflow: hidden; }
    .thumbs button.on { border-color: var(--c-text); opacity: 1; }
    .thumbs img { aspect-ratio: 160/176; object-fit: cover; width: 100%; height: auto; }
    .vid { min-height: 88px; }
    .play { position: absolute; inset: 0; display: grid; place-items: center; color: #fff; font-size: 20px;
      background: rgba(15, 20, 28, .45); }
  `],
    standalone: false
})
export class GalleryComponent implements OnChanges {
  @Input() images: string[] = [];
  @Input() video?: string;
  @Input() alt = '';
  index = 0;

  get count(): number {
    return this.images.length + (this.video ? 1 : 0);
  }

  /** The video, when present, sits right after the images. */
  get onVideo(): boolean {
    return !!this.video && this.index === this.images.length;
  }

  ngOnChanges(): void {
    this.index = 0;
  }

  go(d: number): void {
    this.index = (this.index + d + this.count) % this.count;
  }
}
