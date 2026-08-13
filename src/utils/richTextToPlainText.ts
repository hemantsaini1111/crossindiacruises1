/**
 * Convert RichTextEditor (ReactQuill) HTML into plain text.
 *
 * We store itinerary narrative as simple text (no HTML tags) so the input
 * field content is preserved as "normal text", not HTML markup.
 */
export function richTextHtmlToPlainText(input: string): string {
    if (!input) return '';

    let html = input;

    // Preserve basic layout as newlines before stripping tags.
    html = html
        .replace(/<\s*br\s*\/?>/gi, '\n')
        .replace(/<\/\s*p\s*>\s*<\s*p\s*>/gi, '\n\n')
        .replace(/<\/\s*p\s*>/gi, '\n')
        .replace(/<\/\s*div\s*>/gi, '\n')
        .replace(/<\/\s*li\s*>/gi, '\n');

    // Decode common HTML entities (best-effort).
    html = html
        .replace(/&nbsp;/gi, ' ')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&amp;/gi, '&');

    // Strip remaining tags.
    html = html.replace(/<[^>]*>/g, '');

    // Normalize whitespace/newlines.
    html = html
        .replace(/\r\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n');

    return html.trim();
}

