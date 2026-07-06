import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MockStore } from '../../../../core/mock/mock-store';
import { IconComponent } from '../../../../shared/ui/icon';
import { StatusChipComponent } from '../../../../shared/ui/chip';

@Component({
  selector: 'lc-tab-resumen',
  standalone: true,
  imports: [RouterLink, IconComponent, StatusChipComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid lg:grid-cols-3 gap-4">
      <div class="lc-card">
        <p class="text-label-sm text-secondary">Progreso general</p>
        <p class="font-display text-h3 mt-2">{{ company()?.progressPct }}%</p>
        <div class="mt-3 h-2 bg-neutral rounded-full overflow-hidden">
          <div class="h-full bg-primary" [style.width.%]="company()?.progressPct ?? 0"></div>
        </div>
      </div>

      <div class="lc-card">
        <p class="text-label-sm text-secondary">Fase actual</p>
        <p class="font-display text-h4 mt-2">{{ currentPhase().title || '—' }}</p>
        <p class="text-body-sm text-secondary mt-1">
          {{ currentPhase().activities.length || 0 }} actividades
        </p>
      </div>

      <div class="lc-card">
        <p class="text-label-sm text-secondary">Alertas del cliente</p>
        <p class="font-display text-h3 mt-2 flex items-center gap-2">
          {{ alertCount() }}
          @if (alertCount() > 0) {
            <lc-icon name="alert-triangle" size="20" class="text-amber-600" />
          }
        </p>
        <p class="text-body-sm text-secondary mt-1">Actividades bloqueadas + accesos pendientes</p>
      </div>
    </div>

    <div class="lc-card mt-4">
      <h3 class="font-display text-h4 mb-4">Actividades bloqueadas</h3>
      @if (blocked().length === 0) {
        <p class="text-body-sm text-secondary">No hay actividades bloqueadas por el cliente.</p>
      } @else {
        <ul class="divide-y divide-border">
          @for (a of blocked(); track a.id) {
            <li class="py-3 flex items-start gap-3">
              <lc-status-chip [status]="a.status" />
              <div class="flex-1 min-w-0">
                <p class="text-label-md">{{ a.title }}</p>
                @if (a.blockedReason) {
                  <p class="text-body-sm text-secondary mt-1">{{ a.blockedReason }}</p>
                }
              </div>
              <a [routerLink]="'../fases'" class="lc-btn-link text-body-sm">Ir a fases</a>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class TabResumenComponent {
  private route = inject(ActivatedRoute);
  private store = inject(MockStore);

  private readonly companyId = computed(() => this.route.snapshot.parent?.paramMap.get('id') ?? '');

  readonly company = computed(() => this.store.getCompany(this.companyId()));
  readonly phases = computed(() => this.store.getPhasesFor(this.companyId()));
  readonly currentPhase = computed(() => {
    const id = this.company()?.currentPhaseId;
    return this.phases().find((p) => p.id === id) ?? this.phases()[0];
  });

  readonly blocked = computed(() =>
    this.phases().flatMap((p) => p.activities).filter((a) => a.status === 'blocked_by_client'),
  );

  readonly alertCount = computed(() =>
    this.blocked().length + this.store.getAccessItemsFor(this.companyId()).filter((a) => !a.completed).length,
  );
}
