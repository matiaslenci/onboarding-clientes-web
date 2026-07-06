import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-chip',
  imports: [CommonModule],
  templateUrl: './chip.html',
  styleUrl: './chip.scss',
})
export class Chip {
  @Input() variant: 'neutral' | 'primary' | 'success' | 'warning' | 'error' = 'neutral';

  get cssClass(): string {
    return `lc-chip-${this.variant}`;
  }
}
