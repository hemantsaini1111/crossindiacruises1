/**
 * Cleans rich text HTML before saving: converts &nbsp; to spaces,
 * normalizes repeated whitespace, and trims. Preserves all HTML tags.
 * @deprecated Prefer {@link sanitizeBlogContentForStorage} for blog `content` column storage.
 */
export function cleanRichTextContent(html: string): string {
    return html
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Wraps content for consistent storage (e.g. word-break behavior).
 * Use after cleanRichTextContent when saving blog content.
 */
export function wrapContentNoWordBreak(html: string): string {
    return html;
}

function escapeHtml(s: string): string {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Quill highlight: ql-bg-* class or non-transparent background on span */
function spanLooksLikeHighlight(el: HTMLElement): boolean {
    if ([...el.classList].some((c) => c.includes('ql-bg'))) return true;
    const raw = el.getAttribute('style') || '';
    if (!/background/i.test(raw)) return false;
    const low = raw.toLowerCase().replace(/\s/g, '');
    if (low.includes('background:transparent') || low.includes('background-color:transparent')) return false;
    if (low.includes('background:none') || low.includes('background-color:none')) return false;
    return true;
}

/**
 * Converts rich HTML from the blog editor into stored form for the `content` column:
 * mostly plain text with line breaks, preserving only **bold** (`<strong>`) and
 * **highlight** (`<mark>`, including Quill background / ql-bg spans).
 * Strips headings, lists (flattened to lines with "- "), links (text only), images (alt text if any), etc.
 */
export function sanitizeBlogContentForStorage(html: string): string {
    if (!html || typeof html !== 'string') return '';
    const trimmed = html.replace(/&nbsp;/g, ' ').trim();
    if (!trimmed) return '';

    if (typeof document === 'undefined') {
        return trimmed
            .replace(/<\/(p|div|h[1-6]|li|tr|blockquote)>/gi, '\n')
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<[^>]+>/g, '')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
    }

    const wrapper = document.createElement('div');
    wrapper.innerHTML = trimmed;

    function walk(n: Node): string {
        if (n.nodeType === Node.TEXT_NODE) {
            return escapeHtml(n.textContent ?? '');
        }
        if (n.nodeType !== Node.ELEMENT_NODE) return '';

        const el = n as HTMLElement;
        const t = el.tagName.toLowerCase();

        if (t === 'script' || t === 'style') return '';

        if (t === 'br') return '\n';

        if (t === 'img') {
            const alt = el.getAttribute('alt')?.trim();
            return alt ? escapeHtml(alt) : '';
        }

        const kids = Array.from(el.childNodes).map(walk).join('');

        if (t === 'strong' || t === 'b') {
            return `<strong>${kids}</strong>`;
        }
        if (t === 'mark') {
            return `<mark>${kids}</mark>`;
        }

        if (t === 'span') {
            if (spanLooksLikeHighlight(el)) {
                return `<mark>${kids}</mark>`;
            }
            return kids;
        }

        if (t === 'a') {
            return kids;
        }

        if (t === 'li') {
            const line = kids.trim();
            return line ? `- ${line}\n` : '';
        }

        if (t === 'ul' || t === 'ol') {
            return Array.from(el.children)
                .map((c) => walk(c))
                .join('');
        }

        if (t === 'pre') {
            const text = el.textContent ?? '';
            return (text ? escapeHtml(text) : '') + '\n\n';
        }

        const blockTags = new Set([
            'p',
            'div',
            'h1',
            'h2',
            'h3',
            'h4',
            'h5',
            'h6',
            'blockquote',
            'section',
            'article',
            'main',
            'header',
            'footer',
            'table',
            'tbody',
            'thead',
            'tfoot',
        ]);

        if (t === 'tr') {
            const inner = kids.trim();
            return inner ? `${inner}\n` : '';
        }

        if (t === 'td' || t === 'th') {
            return kids.trim() ? `${kids.trim()}\t` : '';
        }

        if (blockTags.has(t)) {
            const inner = kids.trim();
            return inner ? `${inner}\n\n` : '';
        }

        return kids;
    }

    const out = Array.from(wrapper.childNodes)
        .map(walk)
        .join('')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

    return out;
}
