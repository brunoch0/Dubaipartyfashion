import type { MetadataRoute } from 'next';
import { LOCALES } from '@/lib/i18n';
import { getLookbooks, getProducts } from '@/lib/content';

export const revalidate = 3600;

const BASE = 'https://bellinagrigia.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, lookbooks] = await Promise.all([getProducts(), getLookbooks()]);
  const paths = [
    '',
    '/shop',
    '/lookbook',
    '/about', '/shipping',
    ...products.map((p) => `/shop/${encodeURIComponent(p.slug)}`),
    ...lookbooks.map((b) => `/lookbook/${encodeURIComponent(b.slug)}`),
  ];
  return paths.map((path) => ({
    url: `${BASE}/en${path}`,
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, `${BASE}/${l}${path}`])) },
  }));
}
