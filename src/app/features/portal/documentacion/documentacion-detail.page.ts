import { ChangeDetectionStrategy, Component, ElementRef, ViewChild, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MockStore } from '../../../core/mock/mock-store';
import { PdfService } from '../../../core/services/pdf.service';
import { ToastService } from '../../../core/services/toast.service';
import { DocRendererComponent, extractHeadings } from '../../../shared/ui/doc-renderer';
import { IconComponent } from '../../../shared/ui/icon';

@Component({
  selector: 'lc-portal-doc-detail',
  standalone: true,
  imports: [RouterLink, DocRendererComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="p-6 lg:p-10 max-w-6xl mx-auto">
      <nav class="mb-6">
        <a routerLink="/portal/documentacion" class="text-body-sm text-secondary hover:text-primary inline-flex items-center gap-1">
          <lc-icon name="chevron-left" size="14" /> Volver a documentación
        </a>
      </nav>

      @if (doc(); as d) {
        <div class="grid lg:grid-cols-[1fr_240px] gap-8">
          <article class="min-w-0">
            <header class="mb-8 pb-6 border-b border-border flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-primary">{{ d.category }}</p>
                <h1 class="font-display text-h2 mt-2">{{ d.title }}</h1>
                <p class="text-body-sm text-secondary mt-2">Actualizado {{ formatDate(d.updatedAt) }}</p>
              </div>
              <div class="flex items-center gap-2">
                <button (click)="toggleCompleted()" class="lc-btn-secondary h-10 px-4 text-body-sm">
                  <lc-icon [name]="isCompleted() ? 'check-circle' : 'check'" size="14" />
                  {{ isCompleted() ? 'Marcado como leído' : 'Marcar como leído' }}
                </button>
                <button (click)="download()" class="lc-btn-primary h-10 px-4 text-body-sm">
                  <lc-icon name="download" size="14" />
                  PDF
                </button>
              </div>
            </header>

            <div #docContent>
              <lc-doc-renderer [content]="d.contentJson" />
            </div>
          </article>

          <aside class="hidden lg:block sticky top-6 self-start">
            <p class="text-label-sm text-secondary mb-2">En esta página</p>
            <ul class="space-y-2 border-l border-border pl-4">
              @for (h of headings(); track h.id) {
                <li>
                  <a
                    [attr.href]="'#' + h.id"
                    class="block text-body-sm text-secondary hover:text-primary"
                    [class.pl-4]="h.level === 2"
                    [class.pl-8]="h.level === 3"
                  >{{ h.text }}</a>
                </li>
              } @empty {
                <li class="text-body-sm text-secondary italic">Sin secciones</li>
              }
            </ul>
          </aside>
        </div>
      } @else {
        <p class="text-body-md text-secondary">Documento no encontrado.</p>
      }
    </section>
  `,
})
export class DocumentacionDetailPageComponent {
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);
  private store = inject(MockStore);
  private pdf = inject(PdfService);
  private toast = inject(ToastService);

  @ViewChild('docContent', { static: false }) docContent?: ElementRef<HTMLElement>;

  readonly docId = computed(() => this.route.snapshot.paramMap.get('id') ?? '');
  readonly doc = computed(() => this.store.getDocument(this.docId()));
  readonly headings = computed(() => extractHeadings(this.doc()?.contentJson));

  isCompleted(): boolean {
    const uid = this.auth.currentUser()?.id;
    return !!uid && !!this.doc()?.completedBy?.includes(uid);
  }

  toggleCompleted(): void {
    const uid = this.auth.currentUser()?.id;
    if (!uid) return;
    this.store.toggleDocumentCompletion(this.docId(), uid);
    this.toast.success(this.isCompleted() ? 'Marcado como leído' : 'Marcado como pendiente');
  }

  async download(): Promise<void> {
    if (!this.docContent) return;
    this.toast.info('Generando PDF…');
    try {
      await this.pdf.exportElement(this.docContent.nativeElement, this.doc()?.title ?? 'documento');
      this.toast.success('PDF descargado');
    } catch (e) {
      this.toast.error('No pudimos generar el PDF');
    }
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}
