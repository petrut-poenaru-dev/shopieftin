import { Pipe, PipeTransform } from '@angular/core';

const LEI_INT = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 0 });
const LEI_DEC = new Intl.NumberFormat('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 3499 → "3.499 lei", 12.5 → "12,50 lei". */
export function formatLei(value: number | null | undefined): string {
  if (value == null || isNaN(value)) return '';
  return `${Number.isInteger(value) ? LEI_INT.format(value) : LEI_DEC.format(value)} lei`;
}

@Pipe({
    name: 'lei',
    standalone: false
})
export class LeiPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return formatLei(value);
  }
}

/**
 * Requests a resized photo from the image CDN (Unsplash supports `w`).
 * Local/other URLs are returned unchanged, so the store's own photos just work.
 */
@Pipe({
    name: 'photo',
    standalone: false
})
export class PhotoPipe implements PipeTransform {
  transform(url: string | null | undefined, width = 600, height?: number): string {
    if (!url) return '';
    if (!url.includes('images.unsplash.com')) return url;
    const u = url.replace(/([?&])w=\d+/, `$1w=${width}`);
    return height ? `${u}&h=${height}` : u;
  }
}
