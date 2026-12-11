import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale, pick, type Locale } from '@/lib/i18n';
import { getProducts, getWhatsApp } from '@/lib/content';
import { checkoutEnabled } from '@/lib/orders';
import Checkout from '@/components/Checkout';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ buy?: string; size?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale) || !checkoutEnabled) notFound();
  const l = locale as Locale;
  const { buy, size } = await searchParams;
  const products = (await getProducts())
    .filter((p) => p.status === 'published' && p.price_aed != null)
    .map((p) => ({ slug: p.slug, title: pick(p.title, l), cover: p.cover_image, price: Number(p.price_aed), sizes: p.sizes }));
  return (
    <Checkout
      locale={l}
      products={products}
      buyNow={buy ? { slug: buy, size: size ?? '', qty: 1 } : null}
      whatsapp={await getWhatsApp()}
    />
  );
}
