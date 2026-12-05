import { Injectable } from '@angular/core';
import type { SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

/**
 * Clientul Supabase, creat o singură dată și încărcat leneș (biblioteca nu intră în bundle-ul inițial al site-ului).
 * `client()` dă null cât timp lipsesc cheile din environment.
 */
@Injectable({ providedIn: 'root' })
export class SupabaseService {
  readonly configured = !!(environment.supabaseUrl && environment.supabaseAnonKey);
  private clientPromise?: Promise<SupabaseClient | null>;

  client(): Promise<SupabaseClient | null> {
    if (!this.configured) return Promise.resolve(null);
    this.clientPromise ??= import('@supabase/supabase-js')
      .then(({ createClient }) => createClient(environment.supabaseUrl, environment.supabaseAnonKey))
      .catch(err => {
        console.warn('[supabase]', err);
        this.clientPromise = undefined;
        return null;
      });
    return this.clientPromise;
  }
}
