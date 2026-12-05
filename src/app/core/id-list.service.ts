import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { StorageService } from './storage.service';

/** A persisted list of product ids (base for favourites and comparison). */
abstract class IdListStore {
  protected readonly ids$ = new BehaviorSubject<string[]>([]);
  readonly list$ = this.ids$.asObservable();
  readonly count$ = this.ids$.pipe(map(ids => ids.length));

  protected constructor(private storage: StorageService, private key: string, private max = Infinity) {
    const saved = storage.get<string[]>(key, []);
    this.ids$.next(Array.isArray(saved) ? saved.filter(x => typeof x === 'string') : []);
  }

  get ids(): string[] {
    return this.ids$.value;
  }

  has(id: string): boolean {
    return this.ids$.value.includes(id);
  }

  /** Returns true when the id is in the list after toggling. */
  toggle(id: string): boolean {
    if (this.has(id)) {
      this.remove(id);
      return false;
    }
    const next = [...this.ids$.value, id];
    // Oldest entry drops out when the list is full.
    this.commit(next.slice(Math.max(0, next.length - this.max)));
    return true;
  }

  remove(id: string): void {
    this.commit(this.ids$.value.filter(x => x !== id));
  }

  clear(): void {
    this.commit([]);
  }

  private commit(ids: string[]): void {
    this.ids$.next(ids);
    this.storage.set(this.key, ids);
  }
}

@Injectable({ providedIn: 'root' })
export class WishlistService extends IdListStore {
  constructor(storage: StorageService) {
    super(storage, 'wishlist');
  }
}

export const COMPARE_MAX = 4;

@Injectable({ providedIn: 'root' })
export class CompareService extends IdListStore {
  constructor(storage: StorageService) {
    super(storage, 'compare', COMPARE_MAX);
  }
}
