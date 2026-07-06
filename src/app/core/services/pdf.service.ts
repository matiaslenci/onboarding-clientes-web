import { Injectable } from '@angular/core';

/** Exports an HTMLElement to PDF using html2pdf.js loaded on demand. */
@Injectable({ providedIn: 'root' })
export class PdfService {
  async exportElement(el: HTMLElement, filename: string): Promise<void> {
    const html2pdf = (await import('html2pdf.js')).default;
    await html2pdf()
      .set({
        margin: [15, 15, 20, 15],
        filename: filename.endsWith('.pdf') ? filename : `${filename}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      } as any)
      .from(el)
      .save();
  }
}
