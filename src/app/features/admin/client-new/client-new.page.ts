import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MockStore } from '../../../core/mock/mock-store';
import { ToastService } from '../../../core/services/toast.service';
import { IconComponent } from '../../../shared/ui/icon';

@Component({
  selector: 'lc-admin-client-new',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="lc-container py-8 max-w-2xl">
      <nav class="mb-6">
        <a routerLink="/admin" class="text-body-sm text-secondary hover:text-primary inline-flex items-center gap-1">
          <lc-icon name="chevron-left" size="14" /> Volver a clientes
        </a>
      </nav>

      <h1 class="font-display text-h3 mb-6">Nuevo cliente</h1>

      <form (ngSubmit)="save()" class="space-y-5 lc-card p-6">
        <div>
          <label class="lc-label" for="name">Nombre de la empresa</label>
          <input id="name" class="lc-input" [(ngModel)]="name" name="name" required />
        </div>

        <div>
          <label class="lc-label" for="industry">Rubro</label>
          <input id="industry" class="lc-input" [(ngModel)]="industry" name="industry" placeholder="Ej: Salud, retail, industria…" />
        </div>

        <div>
          <label class="lc-label" for="scope">Alcance contratado (uno por línea)</label>
          <textarea id="scope" class="lc-input h-auto py-2" rows="4" [(ngModel)]="scopeText" name="scope"></textarea>
        </div>

        <div class="flex justify-end gap-3 pt-4 border-t border-border">
          <a routerLink="/admin" class="lc-btn-secondary">Cancelar</a>
          <button type="submit" class="lc-btn-primary">Crear cliente</button>
        </div>
      </form>
    </section>
  `,
})
export class ClientNewPageComponent {
  private store = inject(MockStore);
  private router = inject(Router);
  private toast = inject(ToastService);

  name = '';
  industry = '';
  scopeText = '';

  save() {
    if (!this.name.trim()) return;
    const c = this.store.createCompany({
      name: this.name.trim(),
      industry: this.industry.trim() || 'Sin definir',
      scope: this.scopeText.split('\n').map((s) => s.trim()).filter(Boolean),
    });
    this.toast.success(`Cliente ${c.name} creado`);
    this.router.navigate(['/admin/clients', c.id]);
  }
}
