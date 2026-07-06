import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Button } from '../../../shared/components/button/button';
import { Chip } from '../../../shared/components/chip/chip';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink, Button, Chip],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  clientName = 'Acme Corp';
}
