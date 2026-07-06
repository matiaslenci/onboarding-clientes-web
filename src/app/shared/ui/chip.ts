import { ChangeDetectionStrategy, Component, Input, computed, signal } from '@angular/core';
import { ActivityStatus } from '../../core/models/domain.model';
import { IconComponent } from './icon';

export const STATUS_LABEL: Record<ActivityStatus, string> = {
  pending: 'Pendiente',
  in_progress: 'En progreso',
  blocked_by_client: 'Bloqueada por vos',
  completed: 'Completada',
};

@Component({
  selector: 'lc-status-chip',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [class]="cssClass()">
      @if (icon()) {
        <lc-icon [name]="icon()!" size="12" />
      }
      {{ label() }}
    </span>
  `,
})
export class StatusChipComponent {
  private readonly _status = signal<ActivityStatus>('pending');

  @Input({ required: true }) set status(value: ActivityStatus) {
    this._status.set(value);
  }

  readonly label = computed(() => STATUS_LABEL[this._status()]);

  readonly cssClass = computed(() => {
    switch (this._status()) {
      case 'completed':
        return 'lc-chip-success';
      case 'in_progress':
        return 'lc-chip-primary';
      case 'blocked_by_client':
        return 'lc-chip-warning';
      case 'pending':
      default:
        return 'lc-chip-neutral';
    }
  });

  readonly icon = computed(() => {
    switch (this._status()) {
      case 'completed':
        return 'check' as const;
      case 'in_progress':
        return 'clock' as const;
      case 'blocked_by_client':
        return 'alert-triangle' as const;
      default:
        return null;
    }
  });
}
