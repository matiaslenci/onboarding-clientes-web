import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Button } from '../../../shared/components/button/button';

declare var require: any;

@Component({
  selector: 'app-document-viewer',
  imports: [CommonModule, RouterLink, Button],
  templateUrl: './document-viewer.html',
  styleUrl: './document-viewer.scss',
})
export class DocumentViewer {
  documentHtml = `
    <h1>Manual de Usuario</h1>
    <p>Bienvenido al manual de uso del nuevo sistema web. Este documento le guiará a través de los aspectos básicos.</p>
    <h2>1. Primeros pasos</h2>
    <p>Para comenzar, asegúrese de haber recibido sus credenciales.</p>
    <ul>
      <li>Usuario</li>
      <li>Contraseña temporal</li>
    </ul>
    <blockquote>Nota: Cambie su contraseña en el primer inicio de sesión.</blockquote>
  `;

  exportToPDF() {
    try {
      const html2pdf = require('html2pdf.js');
      const element = document.getElementById('pdf-content');
      const opt = {
        margin:       10,
        filename:     'Documento.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2 },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      
      html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error('Error loading html2pdf', error);
    }
  }
}
