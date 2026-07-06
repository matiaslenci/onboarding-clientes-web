import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MockStore } from '../../../core/mock/mock-store';
import { AuthService } from '../../../core/services/auth.service';
import { IconComponent, IconName } from '../../../shared/ui/icon';

interface Tab {
  path: string;
  label: string;
  icon: IconName;
}

@Component({
  selector: 'lc-admin-client-workspace',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, FormsModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section>
      <div class="bg-surface border-b border-border">
        <div class="lc-container">
          <nav class="pt-6 pb-2 text-body-sm">
            <a routerLink="/admin" class="text-secondary hover:text-primary">Clientes</a>
            <span class="mx-2 text-secondary">/</span>
            <span class="text-tertiary font-semibold">{{ company()?.name ?? '—' }}</span>
          </nav>

          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-4">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-btn bg-primary-soft text-primary font-bold flex items-center justify-center">
                {{ initials() }}
              </div>
              <div>
                <h1 class="font-display text-h4">{{ company()?.name }}</h1>
                <p class="text-body-sm text-secondary">{{ company()?.industry }}</p>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <!-- Selector rápido de cliente -->
              <select class="lc-input h-10 max-w-[220px]" [(ngModel)]="switchId" (ngModelChange)="switchClient($event)">
                <option [ngValue]="null" disabled>Saltar a otro cliente…</option>
                @for (c of allClients(); track c.id) {
                  <option [value]="c.id">{{ c.name }}</option>
                }
              </select>
              <button (click)="viewAsClient()" class="lc-btn-secondary h-10 px-4 text-body-sm">
                <lc-icon name="eye" size="14" />
                Ver como cliente
              </button>
            </div>
          </div>

          <nav class="flex gap-1 overflow-x-auto -mb-px">
            @for (tab of tabs; track tab.path) {
              <a
                [routerLink]="tab.path"
                [routerLinkActiveOptions]="{ exact: tab.path === 'resumen' }"
                routerLinkActive="text-primary border-primary"
                class="flex items-center gap-2 px-4 py-3 border-b-2 border-transparent text-body-sm font-semibold text-secondary hover:text-tertiary whitespace-nowrap"
              >
                <lc-icon [name]="tab.icon" size="16" />
                {{ tab.label }}
              </a>
            }
          </nav>
        </div>
      </div>

      <div class="lc-container py-6 lg:py-8">
        <router-outlet />
      </div>
    </section>
  `,
})
export class ClientWorkspacePageComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(AuthService);
  private store = inject(MockStore);

  switchId: string | null = null;

  readonly tabs: Tab[] = [
    { path: 'resumen', label: 'Resumen', icon: 'layout-dashboard' },
    { path: 'fases', label: 'Fases', icon: 'list' },
    { path: 'alcance', label: 'Alcance', icon: 'briefcase' },
    { path: 'accesos', label: 'Accesos', icon: 'key' },
    { path: 'documentacion', label: 'Documentación', icon: 'book-open' },
    { path: 'entregables', label: 'Entregables', icon: 'package' },
    { path: 'bienvenida', label: 'Bienvenida', icon: 'sparkles' },
    { path: 'equipo', label: 'Equipo', icon: 'users' },
  ];

  readonly companyId = computed(() => this.route.snapshot.paramMap.get('id') ?? '');
  readonly company = computed(() => this.store.getCompany(this.companyId()));

  readonly allClients = computed(() =>
    this.store.companies().filter((c) => c.id !== this.companyId()),
  );

  readonly initials = computed(() =>
    (this.company()?.name ?? '')
      .split(' ')
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase(),
  );

  switchClient(id: string) {
    if (id) this.router.navigate(['/admin/clients', id]);
  }

  viewAsClient() {
    // Impersonate the first admin of the company
    const id = this.companyId();
    const admin = this.store.getUsersFor(id).find((u) => u.role === 'admin');
    if (admin) {
      this.auth.switchTo(admin.id);
      this.router.navigate(['/portal']);
    }
  }
}
