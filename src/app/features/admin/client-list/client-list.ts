import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Button } from '../../../shared/components/button/button';
import { Chip } from '../../../shared/components/chip/chip';

@Component({
  selector: 'app-client-list',
  imports: [CommonModule, RouterLink, Button, Chip],
  templateUrl: './client-list.html',
  styleUrl: './client-list.scss',
})
export class ClientList {
  clients = [
    { id: '1', name: 'Acme Corp', status: 'En progreso', progress: 60, nextAction: 'Revisar checklist' },
    { id: '2', name: 'Globex', status: 'Completado', progress: 100, nextAction: 'Ninguna' },
    { id: '3', name: 'Soylent', status: 'Pendiente', progress: 10, nextAction: 'Aceptar invitación' },
  ];
}
