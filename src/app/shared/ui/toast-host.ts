import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';
import { IconComponent, IconName } from './icon';

@Component({
  selector: 'lc-toast-host',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      @for (t of toast.toasts(); track t.id) {
        <div
          class="flex items-start gap-3 px-4 py-3 rounded-card bg-surface border border-border shadow-card animate-in"
          [class.border-emerald-200]="t.type === 'success'"
          [class.border-red-200]="t.type === 'error'"
          [class.border-amber-200]="t.type === 'warning'"
        >
          <lc-icon
            [name]="iconFor(t.type)"
            size="18"
            [class.text-emerald-600]="t.type === 'success'"
            [class.text-error]="t.type === 'error'"
            [class.text-amber-600]="t.type === 'warning'"
            [class.text-primary]="t.type === 'info'"
          />
          <p class="text-body-sm text-tertiary">{{ t.message }}</p>
        </div>
      }
    </div>
  `,
  styles: `
    .animate-in { animation: slide-in .18s ease-out; }
    @keyframes slide-in {
      from { opacity: 0; transform: translateY(-6px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `,
})
export class ToastHostComponent {
  readonly toast = inject(ToastService);
  iconFor(type: string): IconName {
    switch (type) {
      case 'success': return 'check-circle';
      case 'error': return 'alert-triangle';
      case 'warning': return 'alert-triangle';
      default: return 'sparkles';
    }
  }
}
