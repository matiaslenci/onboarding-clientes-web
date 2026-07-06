import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MockStore } from '../../../core/mock/mock-store';
import { IconComponent } from '../../../shared/ui/icon';

@Component({
  selector: 'lc-portal-dashboard',
  standalone: true,
  imports: [RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="p-6 lg:p-10 space-y-6 max-w-6xl mx-auto">
      <!-- Greeting -->
      <div>
        <h1 class="font-display text-h3 text-tertiary">Hola {{ firstName() }} 👋</h1>
        <p class="text-body-md text-secondary mt-1">
          Bienvenido al portal de {{ company()?.name }}. Este es el estado de tu proyecto.
        </p>
      </div>

      <!-- "Qué sigue / Qué necesito de vos" -->
      <div class="rounded-card border border-primary/40 bg-primary-soft p-6 lg:p-8">
        <div class="flex items-center gap-2 text-primary text-label-sm mb-2">
          <lc-icon name="sparkles" size="16" />
          <span>Qué sigue / Qué necesito de vos</span>
        </div>

        @if (needsAttention().length > 0) {
          <h2 class="font-display text-h4 text-tertiary mb-4">
            Hay {{ needsAttention().length }} {{ needsAttention().length === 1 ? 'ítem' : 'ítems' }} esperándote
          </h2>

          <ul class="space-y-3">
            @for (item of needsAttention(); track item.title) {
              <li class="flex items-start gap-3 p-4 rounded-btn bg-surface border border-border">
                <div class="w-9 h-9 rounded-btn bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                  <lc-icon name="alert-triangle" size="18" />
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-label-md text-tertiary">{{ item.title }}</p>
                  @if (item.detail) {
                    <p class="text-body-sm text-secondary mt-1">{{ item.detail }}</p>
                  }
                </div>
                <a [routerLink]="item.link" class="lc-btn-primary h-10 px-4 text-body-sm whitespace-nowrap">
                  {{ item.cta }}
                  <lc-icon name="arrow-right" size="14" />
                </a>
              </li>
            }
          </ul>
        } @else {
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 rounded-btn bg-primary text-white flex items-center justify-center flex-shrink-0">
              <lc-icon name="check-circle" size="20" />
            </div>
            <div>
              <h2 class="font-display text-h4 text-tertiary mb-1">Todo en orden</h2>
              <p class="text-body-md text-secondary">
                Estamos trabajando en <span class="font-semibold text-tertiary">{{ currentActivity()?.title ?? 'tu proyecto' }}</span>.
                Te avisamos cuando necesitemos algo.
              </p>
            </div>
          </div>
        }
      </div>

      <!-- Primeros pasos -->
      @if (welcome() && !allFirstStepsDone()) {
        <div class="lc-card">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-display text-h4">Primeros pasos</h3>
            <span class="text-body-sm text-secondary">{{ completedFirstSteps() }} de {{ totalFirstSteps() }}</span>
          </div>

          <ul class="space-y-3">
            @for (step of welcome()!.firstSteps; track step.id) {
              <li class="flex items-center gap-3 p-3 rounded-btn hover:bg-neutral">
                <div
                  class="w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                  [class.border-emerald-500]="step.completed"
                  [class.bg-emerald-500]="step.completed"
                  [class.border-border]="!step.completed"
                >
                  @if (step.completed) {
                    <lc-icon name="check" size="12" class="text-white" />
                  }
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-label-md" [class.line-through]="step.completed" [class.text-secondary]="step.completed">
                    {{ step.title }}
                  </p>
                  <p class="text-body-sm text-secondary">{{ step.description }}</p>
                </div>
                <a [routerLink]="step.targetRoute" class="lc-btn-link text-body-sm">Ir</a>
              </li>
            }
          </ul>
        </div>
      }

      <!-- Resumen del proyecto -->
      <div class="grid md:grid-cols-3 gap-4">
        <div class="lc-card">
          <p class="text-label-sm text-secondary">Fase actual</p>
          <p class="font-display text-h4 mt-1">{{ currentPhase().title || '—' }}</p>
          @if (currentActivity()) {
            <p class="text-body-sm text-secondary mt-2">
              Ahora: <span class="text-tertiary font-semibold">{{ currentActivity()?.title }}</span>
            </p>
          }
        </div>

        <div class="lc-card">
          <p class="text-label-sm text-secondary">Progreso general</p>
          <div class="flex items-baseline gap-2 mt-1">
            <p class="font-display text-h3">{{ company()?.progressPct ?? 0 }}%</p>
          </div>
          <div class="mt-3 h-2 bg-neutral rounded-full overflow-hidden">
            <div class="h-full bg-primary transition-all" [style.width.%]="company()?.progressPct ?? 0"></div>
          </div>
        </div>

        <div class="lc-card">
          <p class="text-label-sm text-secondary">Alcance contratado</p>
          <ul class="mt-2 space-y-1">
            @for (item of company()?.scope ?? []; track item) {
              <li class="flex items-center gap-2 text-body-sm">
                <lc-icon name="check" size="14" class="text-primary" />
                {{ item }}
              </li>
            } @empty {
              <li class="text-body-sm text-secondary">Sin definir</li>
            }
          </ul>
        </div>
      </div>

      <!-- Últimos entregables + docs -->
      <div class="grid lg:grid-cols-2 gap-4">
        <div class="lc-card">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-display text-h4">Últimos entregables</h3>
            <a routerLink="/portal/entregables" class="lc-btn-link text-body-sm">Ver todos</a>
          </div>
          <ul class="space-y-2">
            @for (d of latestDeliverables(); track d.id) {
              <li class="flex items-center gap-3 p-2 rounded-btn hover:bg-neutral">
                <div class="w-9 h-9 rounded-btn bg-primary-soft text-primary flex items-center justify-center">
                  <lc-icon name="file" size="16" />
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-label-sm truncate">{{ d.title }}</p>
                  <p class="text-xs text-secondary">{{ d.fileName }}</p>
                </div>
              </li>
            } @empty {
              <li class="text-body-sm text-secondary p-2">Todavía no hay entregables.</li>
            }
          </ul>
        </div>

        <div class="lc-card">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-display text-h4">Documentación reciente</h3>
            <a routerLink="/portal/documentacion" class="lc-btn-link text-body-sm">Ver todo</a>
          </div>
          <ul class="space-y-2">
            @for (d of latestDocs(); track d.id) {
              <li class="flex items-center gap-3 p-2 rounded-btn hover:bg-neutral">
                <div class="w-9 h-9 rounded-btn bg-primary-soft text-primary flex items-center justify-center">
                  <lc-icon name="file-text" size="16" />
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-label-sm truncate">{{ d.title }}</p>
                  <p class="text-xs text-secondary">{{ d.category }}</p>
                </div>
                <a [routerLink]="['/portal/documentacion', d.id]" class="lc-btn-link text-body-sm">Leer</a>
              </li>
            } @empty {
              <li class="text-body-sm text-secondary p-2">Todavía no hay documentos publicados.</li>
            }
          </ul>
        </div>
      </div>
    </section>
  `,
})
export class DashboardPageComponent {
  private auth = inject(AuthService);
  private store = inject(MockStore);

  readonly user = this.auth.currentUser;
  readonly firstName = computed(() => this.user()?.name.split(' ')[0] ?? '');
  readonly companyId = this.auth.companyId;
  readonly company = computed(() => {
    const id = this.companyId();
    return id ? this.store.getCompany(id) : undefined;
  });

  readonly phases = computed(() => {
    const id = this.companyId();
    return id ? this.store.getPhasesFor(id) : [];
  });

  readonly currentPhase = computed(() => {
    const id = this.company()?.currentPhaseId;
    return this.phases().find((p) => p.id === id) ?? this.phases()[0];
  });

  readonly currentActivity = computed(() => {
    const phase = this.currentPhase();
    return phase?.activities.find((a) => a.status === 'in_progress') ??
           phase?.activities.find((a) => a.status !== 'completed');
  });

  readonly welcome = computed(() => {
    const id = this.companyId();
    return id ? this.store.getWelcome(id) : undefined;
  });

  readonly totalFirstSteps = computed(() => this.welcome()?.firstSteps.length ?? 0);
  readonly completedFirstSteps = computed(() => this.welcome()?.firstSteps.filter((s) => s.completed).length ?? 0);
  readonly allFirstStepsDone = computed(() => this.totalFirstSteps() > 0 && this.completedFirstSteps() === this.totalFirstSteps());

  readonly needsAttention = computed(() => {
    const items: Array<{ title: string; detail?: string; cta: string; link: string }> = [];
    const id = this.companyId();
    if (!id) return items;

    // Blocked activities
    for (const phase of this.phases()) {
      for (const activity of phase.activities) {
        if (activity.status === 'blocked_by_client') {
          items.push({
            title: activity.title,
            detail: activity.blockedReason ?? 'Necesitamos tu confirmación para avanzar.',
            cta: 'Revisar',
            link: '/portal/fases',
          });
        }
      }
    }

    // Pending access items
    const pendingAccess = this.store.getAccessItemsFor(id).filter((a) => !a.completed);
    if (pendingAccess.length && this.auth.role() === 'admin') {
      items.push({
        title: `Checklist de accesos: ${pendingAccess.length} pendiente${pendingAccess.length === 1 ? '' : 's'}`,
        detail: 'Marcá cada acceso cuando lo hayas otorgado desde su plataforma.',
        cta: 'Ir al checklist',
        link: '/portal/accesos',
      });
    }

    return items;
  });

  readonly latestDeliverables = computed(() => {
    const id = this.companyId();
    if (!id) return [];
    return [...this.store.getDeliverablesFor(id)]
      .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
      .slice(0, 3);
  });

  readonly latestDocs = computed(() => {
    const id = this.companyId();
    if (!id) return [];
    return this.store.getDocumentsFor(id)
      .filter((d) => d.status === 'published')
      .slice(0, 3);
  });
}
