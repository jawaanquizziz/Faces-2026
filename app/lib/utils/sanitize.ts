/**
 * app/lib/utils/sanitize.ts
 *
 * Input sanitization utilities to prevent injection and malformed character sequences.
 */

export function sanitizeInput(input: string): string {
  if (!input || typeof input !== 'string') return '';
  return input.replace(/[^a-zA-Z0-9_\-@. ]/g, '').trim();
}
