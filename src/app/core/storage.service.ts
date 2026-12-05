import { Injectable } from '@angular/core';

const PREFIX = 'shopieftin.';

/** Safe wrapper around localStorage (private mode / blocked storage won't throw). */
@Injectable({ providedIn: 'root' })
export class StorageService {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* storage unavailable – state stays in memory */
    }
  }
}
