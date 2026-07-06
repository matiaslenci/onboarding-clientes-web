import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Button } from '../button/button';

@Component({
  selector: 'app-drag-drop-upload',
  imports: [CommonModule, Button],
  templateUrl: './drag-drop-upload.html',
  styleUrl: './drag-drop-upload.scss',
})
export class DragDropUpload {
  @Input() multiple = false;
  @Input() accept = '*/*';
  @Output() filesSelected = new EventEmitter<File[]>();

  isDragging = false;

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.emitFiles(files);
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.emitFiles(input.files);
    }
  }

  private emitFiles(fileList: FileList) {
    const files = Array.from(fileList);
    this.filesSelected.emit(files);
  }
}
