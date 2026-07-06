import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MockStore } from '../../../core/mock/mock-store';
import { IconComponent } from '../../../shared/ui/icon';
import { EmptyStateComponent } from '../../../shared/ui/empty-state';
import { tiptapToPlainText } from '../../../shared/ui/doc-renderer';

@Component({
  selector: 'lc-portal-doc-list',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="p-6 lg:p-10 max-w-6xl mx-auto">
      <header class="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="font-display text-h3">Documentación</h1>
          <p class="text-body-md text-secondary mt-1">Todo el material capacitado durante el onboarding.</p>
        </div>

        <div class="relative w-full md:w-80">
          <lc-icon name="search" size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" />
          <input class="lc-input pl-10" placeholder="Buscar documentos…" [(ngModel)]="query" name="q" />
        </div>
      </header>

      @if (filtered().length === 0) {
        <lc-empty-state
          icon="book-open"
          title="Sin documentos disponibles"
          description="Van a aparecer acá cuando el consultor los publique."
        />
      } @else {
        <div class="space-y-8">
          @for (group of grouped(); track group.category) {
            <div>
              <h2 class="font-display text-h4 mb-3">{{ group.category }}</h2>
              <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                @for (doc of group.docs; track doc.id) {
                  <a [routerLink]="['/portal/documentacion', doc.id]" class="lc-card hover:border-primary transition-colors group">
                    <div class="flex items-center gap-2 text-primary">
                      <lc-icon name="file-text" size="16" />
                      <span class="text-xs font-semibold uppercase tracking-wider">{{ doc.category }}</span>
                    </div>
                    <h3 class="font-display text-h4 mt-2 group-hover:text-primary">{{ doc.title }}</h3>
                    <p class="text-body-sm text-secondary mt-2 line-clamp-3">
                      {{ preview(doc.contentJson) }}
                    </p>
                    <div class="flex items-center justify-between mt-4 text-xs text-secondary">
                      <span>Actualizado {{ formatDate(doc.updatedAt) }}</span>
                      @if (isCompleted(doc.id)) {
                        <span class="lc-chip-success text-[10px]">Leído</span>
                      }
                    </div>
                  </a>
                }
              </div>
            </div>
          }
        </div>
      }
    </section>
  `,
})
export class DocumentacionListPageComponent {
  private auth = inject(AuthService);
  private store = inject(MockStore);

  query = '';
  readonly _query = signal('');

  readonly docs = computed(() => {
    const id = this.auth.companyId();
    if (!id) return [];
    return this.store.getDocumentsFor(id).filter((d) => d.status === 'published');
  });

  readonly filtered = computed(() => {
    const q = this.query.trim().toLowerCase();
    if (!q) return this.docs();
    return this.docs().filter((d) => d.title.toLowerCase().includes(q));
  });

  readonly grouped = computed(() => {
    const map = new Map<string, any>();
    const out: { category: string; docs: any[] }[] = [];
    for (const doc of this.filtered()) {
      const cat = doc.category || 'General';
      const existing = out.find((g) => g.category === cat);
      if (existing) existing.docs.push(doc);
      else out.push({ category: cat, docs: [doc] });
    }
    return out;
  });

  preview(content: unknown): string {
    return tiptapToPlainText(content).slice(0, 160);
  }

  isCompleted(docId: string): boolean {
    const uid = this.auth.currentUser()?.id;
    if (!uid) return false;
    const doc = this.store.getDocument(docId);
    return !!doc?.completedBy?.includes(uid);
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
  }
}
