import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Button } from '../../../shared/components/button/button';
import { DragDropUpload } from '../../../shared/components/drag-drop-upload/drag-drop-upload';
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';

@Component({
  selector: 'app-document-editor',
  imports: [CommonModule, RouterLink, Button, DragDropUpload],
  templateUrl: './document-editor.html',
  styleUrl: './document-editor.scss',
})
export class DocumentEditor implements OnInit, OnDestroy {
  editor: Editor | null = null;
  attachedFiles: File[] = [];

  ngOnInit() {
    this.editor = new Editor({
      element: document.querySelector('#tiptap-editor') as Element,
      extensions: [
        StarterKit,
      ],
      content: '<h1>Manual de Usuario</h1><p>Empieza a escribir acá...</p>',
    });
  }

  ngOnDestroy() {
    if (this.editor) {
      this.editor.destroy();
    }
  }

  onFilesSelected(files: File[]) {
    this.attachedFiles = [...this.attachedFiles, ...files];
  }
}
