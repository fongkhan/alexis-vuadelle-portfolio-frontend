import { getMediaUrl } from './api';

const POSITION_CLASSES: Record<string, Record<string, string>> = {
  left: {
    base: 'my-4 mr-6 lg:mr-8 mb-6 float-left rounded-2xl overflow-hidden shadow-sm border border-slate-200',
    small: 'w-1/3',
    medium: 'w-1/2',
    large: 'w-full',
  },
  right: {
    base: 'my-4 ml-6 lg:ml-8 mb-6 float-right rounded-2xl overflow-hidden shadow-sm border border-slate-200',
    small: 'w-1/3',
    medium: 'w-1/2',
    large: 'w-full',
  },
  default: {
    base: 'my-8 rounded-2xl overflow-hidden shadow-sm border border-slate-200 clear-both',
    small: 'max-w-sm mx-auto',
    medium: 'max-w-2xl mx-auto',
    large: 'w-full',
  },
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Bloque javascript:, data:, etc. dans les liens du rich text. */
function safeUrl(url: string): string {
  const trimmed = url.trim();
  return /^(https?:|mailto:|tel:|\/|#)/i.test(trimmed) ? trimmed : '#';
}

export function renderLexicalHtml(content: any): string {
  if (!content?.root?.children) return '';

  function renderChildren(children: any[]): string {
    if (!children) return '';

    return children
      .map((node: any) => {
        if (node.type === 'linebreak') {
          return '<br />';
        }

        // Handle text nodes with Lexical bitmask formatting
        if (node.type === 'text') {
          let text = escapeHtml(node.text || '');
          const format = Number(node.format) || 0;
          if (format & 16) text = `<code class="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-sm">${text}</code>`;
          if (format & 1) text = `<strong>${text}</strong>`;
          if (format & 2) text = `<em>${text}</em>`;
          if (format & 4) text = `<s>${text}</s>`;
          if (format & 8) text = `<u>${text}</u>`;
          return text;
        }

        // Handle links
        // autolink = URL tapée directement dans le texte, détectée par Lexical
        if (node.type === 'link' || node.type === 'autolink') {
          const url = escapeHtml(safeUrl(node.fields?.url || ''));
          const target = node.fields?.newTab
            ? ' target="_blank" rel="noopener noreferrer"'
            : '';
          const innerHtml = renderChildren(node.children);
          return `<a href="${url}"${target} class="text-primary hover:underline">${innerHtml}</a>`;
        }

        // Handle images (uploads)
        if (node.type === 'upload' && node.relationTo === 'media') {
          const imgUrl = getMediaUrl(node.value, 'card');
          if (imgUrl) {
            const alt = escapeHtml(node.value?.alt || '');
            const fields = node.fields || {};
            const position = fields.position || 'default';
            const size = fields.size || 'large';
            const caption = escapeHtml(fields.caption || '');

            const posConfig = POSITION_CLASSES[position] || POSITION_CLASSES.default;
            const sizeClass = posConfig[size] || posConfig.large;
            const containerClass = `${posConfig.base} ${sizeClass}`;

            const imgHtml = `<img src="${imgUrl}" alt="${alt}" class="w-full h-auto object-cover" loading="lazy" />`;
            const captionHtml = caption
              ? `<figcaption class="text-sm text-center text-text-muted p-3 bg-slate-50 border-t border-slate-200">${caption}</figcaption>`
              : '';

            return `<figure class="${containerClass}">${imgHtml}${captionHtml}</figure>`;
          }
        }

        // Handle paragraphs
        if (node.type === 'paragraph') {
          const innerHtml = renderChildren(node.children);
          if (!innerHtml.trim()) return '';
          return `<p class="mb-4 text-text-muted leading-relaxed">${innerHtml}</p>`;
        }

        // Handle headings
        if (node.type === 'heading') {
          const tag = /^h[1-6]$/.test(node.tag) ? node.tag : 'h2';
          const innerHtml = renderChildren(node.children);
          return `<${tag} class="text-2xl md:text-3xl font-heading font-bold mt-10 mb-6 text-text">${innerHtml}</${tag}>`;
        }

        // Handle blockquotes
        if (node.type === 'quote') {
          const innerHtml = renderChildren(node.children);
          return `<blockquote class="border-l-4 border-primary pl-4 md:pl-6 italic my-6 text-text-muted bg-slate-50 py-3 pr-4 rounded-r-lg">${innerHtml}</blockquote>`;
        }

        // Handle lists (ul/ol)
        if (node.type === 'list') {
          const tag = node.tag === 'ol' ? 'ol' : 'ul';
          const listClass = tag === 'ol' ? 'list-decimal' : 'list-disc';
          const innerHtml = renderChildren(node.children);
          return `<${tag} class="${listClass} pl-6 md:pl-8 mb-6 text-text-muted space-y-2 marker:text-primary/70">${innerHtml}</${tag}>`;
        }

        // Handle list items
        if (node.type === 'listitem') {
          const innerHtml = renderChildren(node.children);
          return `<li class="text-text-muted pl-1">${innerHtml}</li>`;
        }

        return renderChildren(node.children || []);
      })
      .join('');
  }

  return renderChildren(content.root.children);
}
