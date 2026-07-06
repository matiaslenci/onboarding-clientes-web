import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { MockStore } from '../../../core/mock/mock-store';
import { ToastService } from '../../../core/services/toast.service';
import { IconComponent } from '../../../shared/ui/icon';
import { EmptyStateComponent } from '../../../shared/ui/empty-state';

@Component({
  selector: 'lc-portal-entregables',
  standalone: true,
  imports: [IconComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="p-6 lg:p-10 max-w-5xl mx-auto">
      <header class="mb-6">
        <h1 class="font-display text-h3">Entregables</h1>
        <p class="text-body-md text-secondary mt-1">
          Archivos y documentos formales del proyecto.
        </p>
      </header>

      @if (items().length === 0) {
        <lc-empty-state
          icon="package"
          title="Todavía no hay entregables"
          description="Van a aparecer acá cuando el consultor los suba."
        />
      } @else {
        <ul class="space-y-3">
          @for (d of items(); track d.id) {
            <li class="lc-card p-5 flex items-start gap-4">
              <div class="w-12 h-12 rounded-btn bg-primary-soft text-primary flex items-center justify-center shrink-0">
                <lc-icon name="file" size="20" />
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="text-label-lg">{{ d.title }}</h3>
                @if (d.description) {
                  <p class="text-body-sm text-secondary mt-1">{{ d.description }}</p>
                }
                <div class="flex items-center gap-3 mt-2 text-xs text-secondary">
                  <span>{{ d.fileName }}</span>
                  <span>·</span>
                  <span>{{ formatSize(d.fileSize) }}</span>
                  <span>·</span>
                  <span>{{ formatDate(d.uploadedAt) }}</span>
                </div>
              </div>
              <button (click)="download(d.id)" class="lc-btn-primary h-10 px-4 text-body-sm">
                <lc-icon name="download" size="14" />
                Descargar
              </button>
            </li>
          }
        </ul>
      }
    </section>
  `,
})
export class EntregablesPageComponent {
  private auth = inject(AuthService);
  private store = inject(MockStore);
  private toast = inject(ToastService);

  readonly items = computed(() => {
    const id = this.auth.companyId();
    return id ? this.store.getDeliverablesFor(id) : [];
  });

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  download(_id: string) {
    this.toast.info('Descarga simulada (mock)');
  }
}
