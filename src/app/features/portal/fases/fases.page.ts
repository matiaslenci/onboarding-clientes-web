import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { MockStore } from '../../../core/mock/mock-store';
import { StatusChipComponent } from '../../../shared/ui/chip';
import { IconComponent } from '../../../shared/ui/icon';

@Component({
  selector: 'lc-portal-fases',
  standalone: true,
  imports: [StatusChipComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="p-6 lg:p-10 max-w-6xl mx-auto">
      <header class="mb-8">
        <h1 class="font-display text-h3">Fases del proyecto</h1>
        <p class="text-body-md text-secondary mt-1">
          Estado actual de cada fase y sus actividades.
        </p>
      </header>

      <div class="space-y-6">
        @for (phase of phases(); track phase.id; let i = $index) {
          <article class="lc-card p-6">
            <header class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-3">
                <span
                  class="w-8 h-8 rounded-full font-bold flex items-center justify-center text-body-sm"
                  [class.bg-primary]="isCurrent(phase.id)"
                  [class.text-white]="isCurrent(phase.id)"
                  [class.bg-neutral]="!isCurrent(phase.id)"
                  [class.text-secondary]="!isCurrent(phase.id)"
                >
                  {{ i + 1 }}
                </span>
                <div>
                  <h2 class="font-display text-h4">{{ phase.title }}</h2>
                  <p class="text-body-sm text-secondary">
                    {{ completedCount(phase) }}/{{ phase.activities.length }} actividades completadas
                  </p>
                </div>
              </div>
              @if (isCurrent(phase.id)) {
                <span class="lc-chip-primary">Fase actual</span>
              }
            </header>

            <ul class="divide-y divide-border">
              @for (a of phase.activities; track a.id) {
                <li class="py-3 flex items-start gap-4">
                  <div class="text-xs text-secondary w-16 shrink-0 pt-1">
                    @if (a.week) { Semana {{ a.week }} }
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-label-md">{{ a.title }}</p>
                    @if (a.blockedReason) {
                      <div class="mt-2 p-3 rounded-btn bg-amber-50 border border-amber-200 text-body-sm text-amber-800 flex items-start gap-2">
                        <lc-icon name="alert-triangle" size="14" class="mt-0.5" />
                        <span>{{ a.blockedReason }}</span>
                      </div>
                    }
                  </div>
                  <lc-status-chip [status]="a.status" />
                </li>
              }
            </ul>
          </article>
        }
      </div>
    </section>
  `,
})
export class PortalFasesPageComponent {
  private auth = inject(AuthService);
  private store = inject(MockStore);

  readonly companyId = this.auth.companyId;
  readonly phases = computed(() => {
    const id = this.companyId();
    return id ? this.store.getPhasesFor(id) : [];
  });

  readonly currentPhaseId = computed(() => {
    const id = this.companyId();
    return id ? this.store.getCompany(id)?.currentPhaseId : undefined;
  });

  isCurrent(id: string) {
    return this.currentPhaseId() === id;
  }

  completedCount(phase: { activities: { status: string }[] }) {
    return phase.activities.filter((a) => a.status === 'completed').length;
  }
}
