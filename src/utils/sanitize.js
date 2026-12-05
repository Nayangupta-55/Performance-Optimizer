/**
 * Strips anything that could be interpreted as markup or script before text
 * is stored in state. React escapes on render too; this is defence in depth.
 */
export function sanitizeText(input, { keepEdges = false } = {}) {
  if (typeof input !== 'string') return '';
  const cleaned = input
    .replace(/<(script|style)[\s\S]*?>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/\bon[a-z]+\s*=/gi, '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ');
  return keepEdges ? cleaned : cleaned.trim();
}
