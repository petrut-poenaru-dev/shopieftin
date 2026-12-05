import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { StorageService } from './storage.service';

export interface DemoUser {
  name: string;
  email: string;
}

/**
 * DEMO: there is no authentication backend. "Logging in" only stores the
 * name/e-mail locally so the header and checkout can be pre-filled.
 */
@Injectable({ providedIn: 'root' })
export class AccountService {
  readonly user$: BehaviorSubject<DemoUser | null>;

  constructor(private storage: StorageService) {
    this.user$ = new BehaviorSubject<DemoUser | null>(storage.get<DemoUser | null>('user', null));
  }

  signIn(user: DemoUser): void {
    this.user$.next(user);
    this.storage.set('user', user);
  }

  signOut(): void {
    this.user$.next(null);
    this.storage.set('user', null);
  }
}
