import { Injectable, computed, effect, signal } from '@angular/core';
import { User, UserRole } from '../models/domain.model';
import { MockStore } from '../mock/mock-store';

const STORAGE_KEY = 'lenci:auth:userId';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _currentUser = signal<User | null>(null);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);
  readonly role = computed<UserRole | null>(() => this._currentUser()?.role ?? null);
  readonly companyId = computed(() => this._currentUser()?.companyId ?? null);

  constructor(private store: MockStore) {
    const savedId = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    if (savedId) {
      const user = this.store.users().find((u) => u.id === savedId);
      if (user) this._currentUser.set(user);
    }

    effect(() => {
      const user = this._currentUser();
      if (typeof localStorage === 'undefined') return;
      if (user) localStorage.setItem(STORAGE_KEY, user.id);
      else localStorage.removeItem(STORAGE_KEY);
    });
  }

  login(email: string, _password: string): boolean {
    const user = this.store.users().find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return false;
    this._currentUser.set(user);
    return true;
  }

  logout(): void {
    this._currentUser.set(null);
  }

  /** Dev-only: switches the current user quickly to test the different role layouts. */
  switchTo(userId: string): void {
    const user = this.store.users().find((u) => u.id === userId);
    if (user) this._currentUser.set(user);
  }
}
