import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IconComponent } from '../../../shared/ui/icon';

@Component({
  selector: 'lc-portal-agenda',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="p-6 lg:p-10 max-w-5xl mx-auto">
      <header class="mb-6">
        <h1 class="font-display text-h3">Agenda de reuniones</h1>
        <p class="text-body-md text-secondary mt-1">
          Reservá una reunión con el consultor cuando lo necesites.
        </p>
      </header>

      <div class="lc-card p-0 overflow-hidden">
        <div class="p-5 border-b border-border flex items-center gap-3">
          <div class="w-10 h-10 rounded-btn bg-primary-soft text-primary flex items-center justify-center">
            <lc-icon name="calendar" size="18" />
          </div>
          <div class="flex-1">
            <h2 class="text-label-lg">Agenda embebida</h2>
            <p class="text-body-sm text-secondary">Configurada con Cal.com — reemplazá la URL en el iframe.</p>
          </div>
          <a
            href="https://cal.com/lenci"
            target="_blank"
            rel="noopener"
            class="lc-btn-secondary h-10 px-4 text-body-sm"
          >
            Abrir en nueva pestaña
            <lc-icon name="arrow-right" size="14" />
          </a>
        </div>
        <div class="aspect-video bg-neutral flex items-center justify-center">
          <!-- Placeholder — reemplazar por <iframe src="https://cal.com/..."></iframe> -->
          <div class="text-center text-secondary p-8">
            <lc-icon name="calendar" size="32" class="mx-auto mb-3 text-primary" />
            <p class="text-body-md">Acá se va a embeber el calendario de Cal.com</p>
            <p class="text-body-sm mt-1">Reemplazá este bloque por un &lt;iframe&gt; con la URL de tu agenda.</p>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class AgendaPageComponent {}
