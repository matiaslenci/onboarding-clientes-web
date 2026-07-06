import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MockStore } from '../../../core/mock/mock-store';
import { IconComponent } from '../../../shared/ui/icon';
import { EmptyStateComponent } from '../../../shared/ui/empty-state';

@Component({
  selector: 'lc-admin-clients-list',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="lc-container py-8">
      <header class="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
        <div>
          <h1 class="font-display text-h3">Clientes</h1>
          <p class="text-body-md text-secondary mt-1">Gestioná todos los proyectos de onboarding.</p>
        </div>
        <a routerLink="/admin/clients/new" class="lc-btn-primary">
          <lc-icon name="plus" size="16" />
          Nuevo cliente
        </a>
      </header>

      <div class="flex flex-col md:flex-row gap-3 mb-6">
        <div class="relative flex-1">
          <lc-icon name="search" size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" />
          <input class="lc-input pl-10" placeholder="Buscar cliente…" [(ngModel)]="query" name="q" />
        </div>
        <select class="lc-input md:w-56" [(ngModel)]="filter" name="filter">
          <option value="all">Todos los estados</option>
          <option value="onboarding">En onboarding</option>
          <option value="active">Activos</option>
          <option value="archived">Archivados</option>
        </select>
      </div>

      @if (filtered().length === 0) {
        <lc-empty-state
          icon="briefcase"
          title="No hay clientes que coincidan"
          description="Probá con otro filtro o creá un nuevo cliente."
        />
      } @else {
        <div class="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          @for (c of filtered(); track c.id) {
            <a [routerLink]="['/admin/clients', c.id]" class="lc-card p-5 hover:border-primary transition-colors block group">
              <header class="flex items-start justify-between gap-3 mb-4">
                <div class="min-w-0">
                  <h3 class="font-display text-h4 group-hover:text-primary truncate">{{ c.name }}</h3>
                  <p class="text-body-sm text-secondary">{{ c.industry }}</p>
                </div>
                <span [class]="statusChipClass(c.status)">{{ statusLabel(c.status) }}</span>
              </header>

              <div class="space-y-3">
                <div>
                  <div class="flex justify-between text-xs text-secondary mb-1">
                    <span>Progreso</span>
                    <span>{{ c.progressPct }}%</span>
                  </div>
                  <div class="h-2 bg-neutral rounded-full overflow-hidden">
                    <div class="h-full bg-primary" [style.width.%]="c.progressPct"></div>
                  </div>
                </div>

                @if (alertsFor(c.id); as a) {
                  @if (a > 0) {
                    <div class="flex items-center gap-2 text-body-sm text-amber-700">
                      <lc-icon name="alert-triangle" size="14" />
                      {{ a }} {{ a === 1 ? 'alerta' : 'alertas' }}
                    </div>
                  } @else {
                    <div class="flex items-center gap-2 text-body-sm text-emerald-700">
                      <lc-icon name="check-circle" size="14" />
                      Sin pendientes
                    </div>
                  }
                }
              </div>
            </a>
          }
        </div>
      }
    </section>
  `,
})
export class ClientsListPageComponent {
  private store = inject(MockStore);
  private router = inject(Router);

  query = '';
  filter: 'all' | 'onboarding' | 'active' | 'archived' = 'all';

  readonly filtered = computed(() => {
    const q = this.query.trim().toLowerCase();
    return this.store
      .companies()
      .filter((c) => (this.filter === 'all' ? true : c.status === this.filter))
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.industry.toLowerCase().includes(q));
  });

  statusLabel(s: string) {
    return { onboarding: 'En onboarding', active: 'Activo', archived: 'Archivado' }[s] ?? s;
  }
  statusChipClass(s: string) {
    return {
      onboarding: 'lc-chip-primary',
      active: 'lc-chip-success',
      archived: 'lc-chip-neutral',
    }[s] ?? 'lc-chip-neutral';
  }

  alertsFor(companyId: string): number {
    const phases = this.store.getPhasesFor(companyId);
    const blocked = phases.flatMap((p) => p.activities).filter((a) => a.status === 'blocked_by_client').length;
    const pendingAccess = this.store.getAccessItemsFor(companyId).filter((a) => !a.completed).length;
    return blocked + pendingAccess;
  }
}
