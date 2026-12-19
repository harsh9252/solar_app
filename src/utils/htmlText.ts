/**
 * Lightweight HTML/text parser for rendering public CMS pages (Terms, Privacy,
 * Learn More) as native React Native Text blocks without a WebView or extra
 * npm dependencies.
 */

export type TextBlockType = 'heading' | 'paragraph' | 'bullet';

export interface TextBlock {
  type: TextBlockType;
  text: string;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&rsquo;|&lsquo;/gi, "'")
    .replace(/&rdquo;|&ldquo;/gi, '"')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) ? String.fromCharCode(n) : '';
    });
}

function stripTags(input: string): string {
  return decodeHtmlEntities(input.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseHtmlToBlocks(raw: string | null | undefined): TextBlock[] {
  if (!raw || typeof raw !== 'string') return [];

  const trimmed = raw.trim();
  if (!trimmed) return [];

  // If there are no HTML tags at all, split on blank lines
  if (!/<[a-z][\s\S]*>/i.test(trimmed)) {
    return trimmed
      .split(/\n{2,}/)
      .map(chunk => chunk.trim())
      .filter(Boolean)
      .map(chunk => ({ type: 'paragraph' as const, text: chunk }));
  }

  // Normalize block boundaries into newline-separated tokens
  const withMarkers = trimmed
    .replace(/<\s*(script|style)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\s*h[1-6][^>]*>/gi, '\n@@H@@')
    .replace(/<\s*\/\s*h[1-6]\s*>/gi, '\n')
    .replace(/<\s*li[^>]*>/gi, '\n@@B@@')
    .replace(/<\s*\/\s*li\s*>/gi, '\n')
    .replace(/<\s*(p|div|section|article|tr|blockquote)[^>]*>/gi, '\n')
    .replace(/<\s*\/\s*(p|div|section|article|tr|blockquote|ul|ol)\s*>/gi, '\n');

  const lines = withMarkers.split('\n');
  const blocks: TextBlock[] = [];

  for (const line of lines) {
    const t = line.trim();
    if (!t) continue;

    if (t.startsWith('@@H@@')) {
      const clean = stripTags(t.slice(5));
      if (clean) blocks.push({ type: 'heading', text: clean });
    } else if (t.startsWith('@@B@@')) {
      const clean = stripTags(t.slice(5));
      if (clean) blocks.push({ type: 'bullet', text: clean });
    } else {
      const clean = stripTags(t);
      if (clean) blocks.push({ type: 'paragraph', text: clean });
    }
  }

  return blocks;
}
