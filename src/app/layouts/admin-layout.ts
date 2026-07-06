import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { MockStore } from '../core/mock/mock-store';
import { IconComponent } from '../shared/ui/icon';
import { ToastHostComponent } from '../shared/ui/toast-host';

@Component({
  selector: 'lc-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent, ToastHostComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex flex-col">
      <header class="sticky top-0 z-30 bg-surface border-b border-border">
        <div class="lc-container flex items-center justify-between h-16">
          <a routerLink="/admin" class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-btn bg-primary text-white font-display font-extrabold flex items-center justify-center">
              L
            </span>
            <span class="font-display font-extrabold text-lg text-tertiary">Portal Lenci</span>
            <span class="lc-chip-primary ml-2">Consultor</span>
          </a>

          <nav class="hidden md:flex items-center gap-1">
            <a
              routerLink="/admin"
              routerLinkActive="text-primary bg-primary-soft"
              [routerLinkActiveOptions]="{ exact: true }"
              class="px-3 py-2 rounded-btn text-secondary hover:text-tertiary text-body-sm font-semibold"
            >Clientes</a>
          </nav>

          <div class="flex items-center gap-3">
            <button
              class="relative w-9 h-9 rounded-btn hover:bg-neutral flex items-center justify-center text-secondary"
              aria-label="Notificaciones"
            >
              <lc-icon name="bell" size="18" />
            </button>

            <div class="relative">
              <button
                (click)="menuOpen.set(!menuOpen())"
                class="flex items-center gap-2 h-9 px-2 pr-3 rounded-btn hover:bg-neutral text-body-sm"
              >
                <span class="w-7 h-7 rounded-full bg-primary-soft text-primary font-bold flex items-center justify-center">
                  {{ initials() }}
                </span>
                <span class="hidden sm:block text-tertiary font-semibold">{{ user()?.name }}</span>
                <lc-icon name="chevron-down" size="14" />
              </button>

              @if (menuOpen()) {
                <div
                  class="absolute right-0 top-full mt-2 w-64 bg-surface border border-border rounded-card shadow-card p-2 z-50"
                  (click)="menuOpen.set(false)"
                >
                  <div class="px-3 py-2 border-b border-border mb-2">
                    <p class="text-label-sm">{{ user()?.name }}</p>
                    <p class="text-xs text-secondary">{{ user()?.email }}</p>
                  </div>

                  <p class="text-xs font-semibold text-secondary px-3 pt-1">Cambiar de rol (dev)</p>
                  @for (u of store.users(); track u.id) {
                    <button
                      (click)="auth.switchTo(u.id)"
                      class="w-full text-left px-3 py-2 rounded-btn text-body-sm hover:bg-neutral flex items-center justify-between"
                    >
                      <span>{{ u.name }}</span>
                      <span class="text-xs text-secondary">{{ roleLabel(u.role) }}</span>
                    </button>
                  }
                  <button
                    (click)="auth.logout()"
                    class="w-full text-left px-3 py-2 mt-2 rounded-btn text-body-sm text-error hover:bg-red-50 flex items-center gap-2 border-t border-border pt-3"
                  >
                    <lc-icon name="log-out" size="14" /> Cerrar sesión
                  </button>
                </div>
              }
            </div>
          </div>
        </div>
      </header>

      <main class="flex-1">
        <router-outlet />
      </main>

      <lc-toast-host />
    </div>
  `,
})
export class AdminLayoutComponent {
  readonly auth = inject(AuthService);
  readonly store = inject(MockStore);
  readonly menuOpen = signal(false);

  readonly user = this.auth.currentUser;
  readonly initials = computed(() => {
    const name = this.user()?.name ?? '';
    return name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  });

  roleLabel(role: string): string {
    return {
      super_admin: 'Consultor',
      admin: 'Admin cliente',
      employee: 'Empleado',
    }[role] ?? role;
  }
}
