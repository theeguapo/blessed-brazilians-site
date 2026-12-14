import { media } from '@wix/sdk';

/** Turn a wix:image:// id (or a plain URL) into a sized https URL. */
export function wixImage(src?: string | null, width = 1000, height = 1250): string {
  if (!src) return '';
  if (src.startsWith('http') || src.startsWith('/')) return src;
  try {
    return media.getScaledToFillImageUrl(src, width, height, {});
  } catch {
    try { return media.getImageUrl(src).url; } catch { return ''; }
  }
}
