import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { IconComponent, IconName } from './icon';

@Component({
  selector: 'lc-empty-state',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center text-center py-16 px-6">
      <div
        class="w-14 h-14 rounded-full bg-primary-soft text-primary flex items-center justify-center mb-4"
      >
        <lc-icon [name]="icon" size="24" />
      </div>
      <h3 class="font-display text-h4 mb-2">{{ title }}</h3>
      <p class="text-secondary max-w-md text-body-sm">{{ description }}</p>
      <div class="mt-6"><ng-content></ng-content></div>
    </div>
  `,
})
export class EmptyStateComponent {
  @Input({ required: true }) title!: string;
  @Input() description = '';
  @Input() icon: IconName = 'sparkles';
}
