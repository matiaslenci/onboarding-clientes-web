import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface TipTapNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TipTapNode[];
  marks?: Array<{ type: string; attrs?: Record<string, unknown> }>;
  text?: string;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function renderMarks(text: string, marks?: TipTapNode['marks']): string {
  if (!marks) return text;
  let out = text;
  for (const mark of marks) {
    switch (mark.type) {
      case 'bold': out = `<strong>${out}</strong>`; break;
      case 'italic': out = `<em>${out}</em>`; break;
      case 'code': out = `<code>${out}</code>`; break;
      case 'strike': out = `<s>${out}</s>`; break;
      case 'underline': out = `<u>${out}</u>`; break;
      case 'link': {
        const href = String(mark.attrs?.['href'] ?? '#');
        out = `<a href="${escapeHtml(href)}" target="_blank" rel="noopener">${out}</a>`;
        break;
      }
    }
  }
  return out;
}

function renderChildren(nodes?: TipTapNode[]): string {
  if (!nodes) return '';
  return nodes.map(renderNode).join('');
}

function renderNode(node: TipTapNode): string {
  switch (node.type) {
    case 'doc': return renderChildren(node.content);
    case 'paragraph': return `<p>${renderChildren(node.content)}</p>`;
    case 'heading': {
      const level = Number(node.attrs?.['level'] ?? 1);
      return `<h${level}>${renderChildren(node.content)}</h${level}>`;
    }
    case 'bulletList': return `<ul>${renderChildren(node.content)}</ul>`;
    case 'orderedList': return `<ol>${renderChildren(node.content)}</ol>`;
    case 'listItem': return `<li>${renderChildren(node.content)}</li>`;
    case 'taskList': return `<ul class="task-list">${renderChildren(node.content)}</ul>`;
    case 'taskItem': {
      const checked = !!node.attrs?.['checked'];
      const check = checked
        ? '<span class="inline-block w-4 h-4 mr-2 rounded bg-primary text-white text-center text-xs align-middle">✓</span>'
        : '<span class="inline-block w-4 h-4 mr-2 rounded border border-border align-middle"></span>';
      return `<li class="flex items-start">${check}<span>${renderChildren(node.content)}</span></li>`;
    }
    case 'blockquote': return `<blockquote>${renderChildren(node.content)}</blockquote>`;
    case 'codeBlock': return `<pre><code>${escapeHtml((node.content ?? []).map((c) => c.text ?? '').join(''))}</code></pre>`;
    case 'horizontalRule': return `<hr />`;
    case 'hardBreak': return `<br />`;
    case 'text': return renderMarks(escapeHtml(node.text ?? ''), node.marks);
    default:
      // Fallback: render children if any
      return renderChildren(node.content);
  }
}

export function tiptapToHtml(json: unknown): string {
  if (!json || typeof json !== 'object') return '';
  return renderNode(json as TipTapNode);
}

export function tiptapToPlainText(json: unknown): string {
  if (!json || typeof json !== 'object') return '';
  const stack: TipTapNode[] = [json as TipTapNode];
  const out: string[] = [];
  while (stack.length) {
    const n = stack.shift()!;
    if (n.text) out.push(n.text);
    if (n.content) stack.push(...n.content);
  }
  return out.join(' ');
}

export function extractHeadings(json: unknown): Array<{ level: number; text: string; id: string }> {
  if (!json || typeof json !== 'object') return [];
  const out: Array<{ level: number; text: string; id: string }> = [];
  const walk = (n: TipTapNode) => {
    if (n.type === 'heading') {
      const level = Number(n.attrs?.['level'] ?? 1);
      const text = tiptapToPlainText(n).trim();
      out.push({
        level,
        text,
        id: text.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-'),
      });
    }
    n.content?.forEach(walk);
  };
  walk(json as TipTapNode);
  return out;
}

@Component({
  selector: 'lc-doc-renderer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<article class="prose-doc" [innerHTML]="html()"></article>`,
})
export class DocRendererComponent {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly _content = signal<unknown>(null);

  @Input({ required: true }) set content(value: unknown) {
    this._content.set(value);
  }

  readonly html = computed<SafeHtml>(() =>
    this.sanitizer.bypassSecurityTrustHtml(tiptapToHtml(this._content()))
  );
}
