export interface TextLayoutOptions {
  text: string;
  fontSize: number;
  lineHeight: number;
  maxWidth: number;
  letterSpacing?: number;
}

export interface TextLayoutResult {
  lines: string[];
  lineHeightPx: number;
  totalHeight: number;
}

/**
 * Deterministic word-wrap layout shared between Canvas2D preview and ASS render plan.
 * Computing explicit line breaks once guarantees preview/render parity.
 */
export function layoutTextLines(options: TextLayoutOptions): TextLayoutResult {
  const { text, fontSize, lineHeight, maxWidth, letterSpacing = 0 } = options;
  const approxCharWidth = fontSize * 0.56 + Math.max(0, letterSpacing);
  const maxCharsPerLine = Math.max(1, Math.floor(maxWidth / approxCharWidth));
  const lineHeightPx = Math.round(fontSize * lineHeight);

  const rawParagraphs = text.split(/\r?\n/);
  const lines: string[] = [];

  for (const para of rawParagraphs) {
    if (para.length === 0) {
      lines.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let current = '';
    for (const word of words) {
      if (!current) {
        current = word;
      } else if (current.length + 1 + word.length <= maxCharsPerLine) {
        current = `${current} ${word}`;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) {
      lines.push(current);
    }
  }

  return {
    lines,
    lineHeightPx,
    totalHeight: lines.length * lineHeightPx,
  };
}
