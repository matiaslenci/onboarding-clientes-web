import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { MockStore } from '../../../core/mock/mock-store';
import { ToastService } from '../../../core/services/toast.service';
import { IconComponent } from '../../../shared/ui/icon';

@Component({
  selector: 'lc-portal-equipo',
  standalone: true,
  imports: [FormsModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="p-6 lg:p-10 max-w-5xl mx-auto">
      <header class="mb-6">
        <h1 class="font-display text-h3">Equipo</h1>
        <p class="text-body-md text-secondary mt-1">Invitá a los miembros que van a usar la herramienta.</p>
      </header>

      <div class="lc-card p-5 mb-6">
        <h2 class="text-label-lg mb-4">Invitar a un empleado</h2>
        <form (ngSubmit)="invite()" class="flex flex-col sm:flex-row gap-3">
          <input
            class="lc-input flex-1"
            type="email"
            [(ngModel)]="email"
            name="email"
            placeholder="nombre@empresa.com"
            required
          />
          <select class="lc-input sm:w-48" [(ngModel)]="role" name="role">
            <option value="employee">Empleado</option>
            <option value="admin">Administrador</option>
          </select>
          <button type="submit" class="lc-btn-primary sm:w-auto">
            <lc-icon name="send" size="14" />
            Enviar invitación
          </button>
        </form>
      </div>

      <div class="lc-card p-0 overflow-hidden">
        <div class="p-5 border-b border-border">
          <h2 class="text-label-lg">Miembros ({{ users().length }})</h2>
        </div>
        <table class="w-full text-body-sm">
          <thead class="bg-neutral text-xs uppercase tracking-wider text-secondary">
            <tr>
              <th class="text-left px-5 py-3">Nombre</th>
              <th class="text-left px-5 py-3">Rol</th>
              <th class="text-left px-5 py-3">Progreso de capacitación</th>
            </tr>
          </thead>
          <tbody>
            @for (u of users(); track u.id) {
              <tr class="border-t border-border">
                <td class="px-5 py-3">
                  <div class="flex items-center gap-3">
                    <span class="w-8 h-8 rounded-full bg-primary-soft text-primary text-xs font-bold flex items-center justify-center">
                      {{ initials(u.name) }}
                    </span>
                    <div>
                      <p class="font-semibold text-tertiary">{{ u.name }}</p>
                      <p class="text-xs text-secondary">{{ u.email }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-5 py-3">
                  <span class="lc-chip-neutral">{{ roleLabel(u.role) }}</span>
                </td>
                <td class="px-5 py-3">
                  @if (progressFor(u.id); as p) {
                    <div class="flex items-center gap-3">
                      <div class="flex-1 h-2 bg-neutral rounded-full overflow-hidden max-w-[180px]">
                        <div class="h-full bg-primary" [style.width.%]="p.pct"></div>
                      </div>
                      <span class="text-xs text-secondary">{{ p.done }}/{{ p.total }}</span>
                    </div>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
})
export class EquipoPageComponent {
  private auth = inject(AuthService);
  private store = inject(MockStore);
  private toast = inject(ToastService);

  email = '';
  role: 'admin' | 'employee' = 'employee';

  readonly users = computed(() => {
    const id = this.auth.companyId();
    return id ? this.store.getUsersFor(id) : [];
  });

  readonly totalDocs = computed(() => {
    const id = this.auth.companyId();
    return id ? this.store.getDocumentsFor(id).filter((d) => d.status === 'published').length : 0;
  });

  invite() {
    if (!this.email) return;
    const id = this.auth.companyId();
    if (!id) return;
    this.store.inviteUser(id, this.email, this.role);
    this.toast.success(`Invitación enviada a ${this.email}`);
    this.email = '';
  }

  initials(name: string) {
    return name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  }

  roleLabel(role: string) {
    return { super_admin: 'Consultor', admin: 'Admin', employee: 'Empleado' }[role] ?? role;
  }

  progressFor(userId: string) {
    const id = this.auth.companyId();
    if (!id) return null;
    const docs = this.store.getDocumentsFor(id).filter((d) => d.status === 'published');
    const total = docs.length;
    const done = docs.filter((d) => d.completedBy?.includes(userId)).length;
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }
}
