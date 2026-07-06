import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { MockStore } from '../../../core/mock/mock-store';
import { ToastService } from '../../../core/services/toast.service';
import { IconComponent } from '../../../shared/ui/icon';
import { EmptyStateComponent } from '../../../shared/ui/empty-state';

@Component({
  selector: 'lc-portal-accesos',
  standalone: true,
  imports: [FormsModule, IconComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="p-6 lg:p-10 max-w-4xl mx-auto">
      <header class="mb-6">
        <h1 class="font-display text-h3">Checklist de accesos</h1>
        <p class="text-body-md text-secondary mt-1">
          Marcá cada ítem cuando hayas otorgado el acceso desde la herramienta correspondiente.
        </p>
      </header>

      <div class="flex items-start gap-2 p-4 rounded-btn bg-amber-50 border border-amber-200 text-amber-800 text-body-sm mb-6">
        <lc-icon name="alert-triangle" size="16" class="mt-0.5 shrink-0" />
        <div>
          <p class="font-semibold">Nunca ingreses contraseñas ni datos sensibles.</p>
          <p>Los accesos se otorgan desde cada herramienta (invitando por email o creando un usuario dedicado).</p>
        </div>
      </div>

      @if (items().length === 0) {
        <lc-empty-state
          icon="key"
          title="No hay accesos pendientes"
          description="Cuando el consultor cargue accesos, van a aparecer acá."
        />
      } @else {
        <ul class="space-y-3">
          @for (item of items(); track item.id) {
            <li class="lc-card p-5">
              <div class="flex items-start gap-4">
                <button
                  (click)="toggle(item.id)"
                  [attr.aria-label]="item.completed ? 'Desmarcar' : 'Marcar como completado'"
                  class="w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors"
                  [class.border-emerald-500]="item.completed"
                  [class.bg-emerald-500]="item.completed"
                  [class.border-border]="!item.completed"
                  [class.hover:border-primary]="!item.completed"
                >
                  @if (item.completed) {
                    <lc-icon name="check" size="14" class="text-white" />
                  }
                </button>

                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-3 flex-wrap">
                    <h3 class="text-label-lg" [class.line-through]="item.completed" [class.text-secondary]="item.completed">
                      {{ item.title }}
                    </h3>
                    @if (item.completed) {
                      <span class="lc-chip-success">Completado</span>
                    }
                  </div>

                  <p class="text-body-sm text-secondary mt-2 whitespace-pre-line">{{ item.instructions }}</p>

                  @if (!item.completed) {
                    <div class="mt-4">
                      <label class="lc-label" [for]="'note-' + item.id">Notas (opcional)</label>
                      <textarea
                        [id]="'note-' + item.id"
                        rows="2"
                        class="lc-input h-auto py-2 resize-none"
                        placeholder="Ej: creamos el usuario onboarding@empresa.com con permisos de lectura."
                        [ngModel]="notes()[item.id] || ''"
                        (ngModelChange)="setNote(item.id, $event)"
                        [name]="'note-' + item.id"
                      ></textarea>
                      <p class="text-xs text-secondary mt-1">
                        ⚠ No incluyas contraseñas ni tokens. Solo el email o usuario invitado.
                      </p>
                    </div>
                  } @else if (item.note) {
                    <div class="mt-3 p-3 rounded-btn bg-neutral text-body-sm text-secondary">
                      {{ item.note }}
                    </div>
                  }
                </div>
              </div>
            </li>
          }
        </ul>
      }
    </section>
  `,
})
export class PortalAccesosPageComponent {
  private auth = inject(AuthService);
  private store = inject(MockStore);
  private toast = inject(ToastService);

  readonly notes = signal<Record<string, string>>({});

  readonly items = computed(() => {
    const id = this.auth.companyId();
    return id ? this.store.getAccessItemsFor(id) : [];
  });

  setNote(id: string, value: string) {
    this.notes.update((n) => ({ ...n, [id]: value }));
  }

  toggle(id: string) {
    const user = this.auth.currentUser()?.id ?? '';
    const note = this.notes()[id];
    this.store.toggleAccessItem(id, user, note);
    const item = this.items().find((i) => i.id === id);
    if (item?.completed) this.toast.success('Marcado como completado');
    else this.toast.info('Marcado como pendiente');
  }
}
