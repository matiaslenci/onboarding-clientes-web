import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { MockStore } from '../core/mock/mock-store';
import { IconComponent, IconName } from '../shared/ui/icon';
import { ToastHostComponent } from '../shared/ui/toast-host';

interface NavItem {
  route: string;
  label: string;
  icon: IconName;
  adminOnly?: boolean;
}

@Component({
  selector: 'lc-portal-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent, ToastHostComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex flex-col lg:flex-row bg-neutral">
      <!-- Mobile top bar -->
      <header class="lg:hidden sticky top-0 z-30 bg-surface border-b border-border">
        <div class="flex items-center justify-between px-4 h-14">
          <div class="flex items-center gap-2">
            <span class="w-7 h-7 rounded-btn bg-primary text-white font-display font-extrabold flex items-center justify-center text-sm">L</span>
            <span class="font-display font-extrabold text-tertiary">{{ company()?.name }}</span>
          </div>
          <button (click)="mobileOpen.set(!mobileOpen())" class="w-9 h-9 rounded-btn hover:bg-neutral flex items-center justify-center text-secondary">
            <lc-icon [name]="mobileOpen() ? 'x' : 'menu'" size="20" />
          </button>
        </div>
      </header>

      <!-- Sidebar -->
      <aside
        class="lg:w-72 lg:sticky lg:top-0 lg:h-screen bg-surface border-r border-border flex-shrink-0"
        [class.hidden]="!mobileOpen()"
        [class.lg:block]="true"
      >
        <div class="hidden lg:flex items-center gap-2 px-6 h-16 border-b border-border">
          <span class="w-8 h-8 rounded-btn bg-primary text-white font-display font-extrabold flex items-center justify-center">L</span>
          <div class="flex flex-col">
            <span class="font-display font-extrabold text-tertiary leading-tight">Portal Lenci</span>
            <span class="text-xs text-secondary">{{ company()?.name }}</span>
          </div>
        </div>

        <nav class="p-3 space-y-1">
          @for (item of visibleNavItems(); track item.route) {
            <a
              [routerLink]="item.route"
              [routerLinkActiveOptions]="{ exact: item.route === '/portal' }"
              routerLinkActive="bg-primary-soft text-primary"
              (click)="mobileOpen.set(false)"
              class="flex items-center gap-3 px-3 py-2.5 rounded-btn text-body-sm text-secondary hover:text-tertiary hover:bg-neutral font-semibold"
            >
              <lc-icon [name]="item.icon" size="18" />
              {{ item.label }}
            </a>
          }
        </nav>

        <div class="mt-4 p-3 border-t border-border">
          <a
            href="https://wa.me/5491100000000?text=Hola%2C%20necesito%20ayuda%20con%20el%20portal"
            target="_blank"
            rel="noopener"
            class="lc-btn-secondary w-full text-body-sm h-10 px-3"
          >
            <lc-icon name="message-circle" size="16" />
            WhatsApp al consultor
          </a>
        </div>

        <div class="p-3 mt-2 border-t border-border">
          <div class="flex items-center gap-3 px-2 py-2 rounded-btn">
            <span class="w-8 h-8 rounded-full bg-primary-soft text-primary font-bold flex items-center justify-center">
              {{ initials() }}
            </span>
            <div class="flex-1 min-w-0">
              <p class="text-label-sm truncate">{{ user()?.name }}</p>
              <p class="text-xs text-secondary truncate">{{ roleLabel(user()?.role) }}</p>
            </div>
            <button (click)="devMenuOpen.set(!devMenuOpen())" class="w-7 h-7 rounded-btn hover:bg-neutral text-secondary flex items-center justify-center">
              <lc-icon name="more-horizontal" size="16" />
            </button>
          </div>

          @if (devMenuOpen()) {
            <div class="mt-2 p-2 bg-neutral rounded-card">
              <p class="text-xs font-semibold text-secondary px-2 mb-1">Cambiar de rol (dev)</p>
              @for (u of store.users(); track u.id) {
                <button
                  (click)="auth.switchTo(u.id); devMenuOpen.set(false)"
                  class="w-full text-left px-2 py-1.5 rounded text-body-sm hover:bg-surface flex items-center justify-between"
                >
                  <span>{{ u.name }}</span>
                  <span class="text-xs text-secondary">{{ roleLabel(u.role) }}</span>
                </button>
              }
              <button
                (click)="auth.logout()"
                class="w-full text-left px-2 py-1.5 mt-2 rounded text-body-sm text-error hover:bg-red-50 flex items-center gap-2 border-t border-border pt-2"
              >
                <lc-icon name="log-out" size="14" /> Cerrar sesión
              </button>
            </div>
          }
        </div>
      </aside>

      <main class="flex-1 min-w-0">
        <router-outlet />
      </main>

      <lc-toast-host />
    </div>
  `,
})
export class PortalLayoutComponent {
  readonly auth = inject(AuthService);
  readonly store = inject(MockStore);
  readonly mobileOpen = signal(false);
  readonly devMenuOpen = signal(false);

  readonly user = this.auth.currentUser;
  readonly company = computed(() => {
    const id = this.auth.companyId();
    return id ? this.store.getCompany(id) : undefined;
  });

  readonly initials = computed(() => {
    const name = this.user()?.name ?? '';
    return name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  });

  readonly navItems: NavItem[] = [
    { route: '/portal', label: 'Bienvenida', icon: 'layout-dashboard' },
    { route: '/portal/fases', label: 'Fases del proyecto', icon: 'list' },
    { route: '/portal/accesos', label: 'Checklist de accesos', icon: 'key', adminOnly: true },
    { route: '/portal/documentacion', label: 'Documentación', icon: 'book-open' },
    { route: '/portal/entregables', label: 'Entregables', icon: 'package' },
    { route: '/portal/equipo', label: 'Equipo', icon: 'users', adminOnly: true },
    { route: '/portal/agenda', label: 'Agenda', icon: 'calendar' },
  ];

  readonly visibleNavItems = computed(() => {
    const isEmployee = this.auth.role() === 'employee';
    return this.navItems.filter((n) => !n.adminOnly || !isEmployee);
  });

  roleLabel(role?: string | null): string {
    if (!role) return '';
    return {
      super_admin: 'Consultor',
      admin: 'Administrador',
      employee: 'Empleado',
    }[role] ?? role;
  }
}
