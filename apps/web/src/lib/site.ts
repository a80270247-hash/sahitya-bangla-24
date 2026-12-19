export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://sahityabangla24.vercel.app').replace(/\/$/, '');
export const SITE_NAME = 'সাহিত্য বাংলা 24';
export const SITE_TAGLINE = 'সত্যের পথে, সবসময়';

/** decodeURIComponent that never throws on malformed input */
export function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Plain-text summary for meta descriptions */
export function summarize(text: string | null | undefined, max = 160): string {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? clean.slice(0, max - 1).trimEnd() + '…' : clean;
}
