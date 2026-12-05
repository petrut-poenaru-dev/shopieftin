import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';

export type ProductEventType = 'click' | 'view' | 'add_to_cart' | 'whatsapp';

export const PRODUCT_EVENT_LABELS: Record<ProductEventType, string> = {
  click: 'Click-uri',
  view: 'Vizualizări',
  add_to_cart: 'Adăugări în coș',
  whatsapp: 'Comenzi WhatsApp',
};

/** Trimite evenimente pe produs în Supabase (tabela product_events). Nu blochează și nu aruncă erori. */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly sessionId = this.readSessionId();

  constructor(private supabase: SupabaseService) {}

  track(productId: string, type: ProductEventType): void {
    if (!this.supabase.configured || !productId) return;
    this.supabase.client().then(async db => {
      if (!db) return;
      const { error } = await db.from('product_events').insert({ product_id: productId, event_type: type, session_id: this.sessionId });
      if (error) console.warn('[analytics]', error.message);
    });
  }

  /** Id anonim per tab, ca să se poată număra și vizitatori unici mai târziu. */
  private readSessionId(): string {
    try {
      let id = sessionStorage.getItem('shopieftin.sid');
      if (!id) {
        id = crypto.randomUUID();
        sessionStorage.setItem('shopieftin.sid', id);
      }
      return id;
    } catch {
      return 'anon';
    }
  }
}
