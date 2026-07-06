import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Chip } from '../../../shared/components/chip/chip';

@Component({
  selector: 'app-client-detail',
  imports: [CommonModule, RouterLink, Chip],
  templateUrl: './client-detail.html',
  styleUrl: './client-detail.scss',
})
export class ClientDetail {
  client = {
    id: '1',
    name: 'Acme Corp',
    email: 'dueño@acme.com',
    status: 'En progreso',
    activities: [
      { id: '1', title: 'Checklist de Accesos', description: 'Credenciales de hosting y dominio', status: 'pending' },
      { id: '2', title: 'Reunión Kickoff', description: 'Presentación del equipo', status: 'done' },
      { id: '3', title: 'Desarrollo Frontend', description: 'Maquetado del sitio web', status: 'waiting' },
    ],
    documents: [
      { id: 'd1', title: 'Manual de Usuario' },
      { id: 'd2', title: 'Reporte Inicial' },
    ]
  };
}
