import type { MLText } from './i18n';

/** Shop menu categories, in display order. Add a line to add a menu item; empty categories stay hidden. */
export const CATEGORIES: { value: string; label: MLText }[] = [
  { value: 'slip-dress', label: { en: 'Slip Dresses', ko: '슬립 드레스', ar: 'فساتين ساتان' } },
  { value: 'robe', label: { en: 'Robes', ko: '로브', ar: 'أرواب' } },
  { value: 'wrap-skirt', label: { en: 'Wrap Skirts', ko: '랩 스커트', ar: 'تنانير ملفوفة' } },
];

/** URL-safe slug: "The Flow Linen Robe '26 - Khaki" → "the-flow-linen-robe-26-khaki" */
export function toSlug(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
