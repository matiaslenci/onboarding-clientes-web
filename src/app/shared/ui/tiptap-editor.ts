import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Link from '@tiptap/extension-link';
import { IconComponent, IconName } from './icon';

interface ToolbarAction {
  icon: IconName;
  label: string;
  action: () => void;
  isActive?: () => boolean;
}

@Component({
  selector: 'lc-tiptap-editor',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-card border border-border bg-surface overflow-hidden">
      <!-- Toolbar -->
      <div class="flex items-center flex-wrap gap-1 px-2 py-2 border-b border-border bg-neutral">
        @for (a of actions; track a.label) {
          <button
            type="button"
            (click)="a.action()"
            [title]="a.label"
            class="w-8 h-8 rounded-btn flex items-center justify-center text-secondary hover:text-tertiary hover:bg-surface"
            [class.text-primary]="a.isActive && a.isActive()"
            [class.bg-primary-soft]="a.isActive && a.isActive()"
          >
            <lc-icon [name]="a.icon" size="14" />
          </button>
        }
        <div class="flex-1"></div>
        <div class="text-xs text-secondary px-2">{{ savedLabel() }}</div>
      </div>

      <!-- Editor -->
      <div class="p-4 lg:p-6">
        <div #host class="prose-doc min-h-[300px] outline-none"></div>
      </div>
    </div>
  `,
})
export class TiptapEditorComponent implements AfterViewInit, OnDestroy, OnInit {
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLDivElement>;

  @Input() content: unknown = null;
  @Input() placeholder = 'Escribí acá o presioná "/" para insertar…';
  @Output() readonly contentChange = new EventEmitter<unknown>();

  private editor?: Editor;
  readonly savedLabel = signal('Guardado');
  private saveTimeout: ReturnType<typeof setTimeout> | undefined;

  actions: ToolbarAction[] = [];

  ngOnInit(): void {
    // Placeholder — real toolbar set up after editor init
  }

  ngAfterViewInit(): void {
    this.editor = new Editor({
      element: this.host.nativeElement,
      extensions: [
        StarterKit.configure({}),
        Placeholder.configure({ placeholder: this.placeholder }),
        TaskList,
        TaskItem.configure({ nested: true }),
        Link.configure({ openOnClick: false }),
      ],
      content: this.content ?? { type: 'doc', content: [{ type: 'paragraph' }] },
      onUpdate: ({ editor }) => {
        this.savedLabel.set('Guardando…');
        clearTimeout(this.saveTimeout);
        this.saveTimeout = setTimeout(() => {
          this.contentChange.emit(editor.getJSON());
          this.savedLabel.set('Guardado');
        }, 400);
      },
    });

    const e = this.editor;
    this.actions = [
      { icon: 'edit-3', label: 'H1', action: () => e.chain().focus().toggleHeading({ level: 1 }).run(), isActive: () => e.isActive('heading', { level: 1 }) },
      { icon: 'edit-3', label: 'H2', action: () => e.chain().focus().toggleHeading({ level: 2 }).run(), isActive: () => e.isActive('heading', { level: 2 }) },
      { icon: 'list', label: 'Lista con viñetas', action: () => e.chain().focus().toggleBulletList().run(), isActive: () => e.isActive('bulletList') },
      { icon: 'list', label: 'Lista numerada', action: () => e.chain().focus().toggleOrderedList().run(), isActive: () => e.isActive('orderedList') },
      { icon: 'check-circle', label: 'Checklist', action: () => e.chain().focus().toggleTaskList().run(), isActive: () => e.isActive('taskList') },
      { icon: 'file-text', label: 'Cita', action: () => e.chain().focus().toggleBlockquote().run(), isActive: () => e.isActive('blockquote') },
      { icon: 'file', label: 'Bloque de código', action: () => e.chain().focus().toggleCodeBlock().run(), isActive: () => e.isActive('codeBlock') },
    ];
  }

  ngOnDestroy(): void {
    this.editor?.destroy();
    clearTimeout(this.saveTimeout);
  }
}
