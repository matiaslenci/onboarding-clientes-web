import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-button',
  imports: [CommonModule],
  templateUrl: './button.html',
  styleUrl: './button.scss',
})
export class Button {
  @Input() variant: 'primary' | 'secondary' | 'ghost' | 'link' = 'primary';
  @Input() type: 'button' | 'submit' = 'button';
  @Input() disabled = false;
  
  get cssClass(): string {
    return `lc-btn-${this.variant}`;
  }
}
