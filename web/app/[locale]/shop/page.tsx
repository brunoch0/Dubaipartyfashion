import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale, pick, type Locale } from '@/lib/i18n';
import { CATEGORIES } from '@/lib/catalog';
import { checkoutEnabled } from '@/lib/orders';
import { t } from '@/lib/dictionary';
import { getProducts } from '@/lib/content';
import { ProductCard } from '@/components/cards';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: t('nav_shop', locale as Locale) };
}

export default async function ShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ c?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  const { c } = await searchParams;

  // category menu order first, then the admin sort value; uncategorised last
  const rank = (cat: string) => {
    const i = CATEGORIES.findIndex((x) => x.value === cat);
    return i === -1 ? CATEGORIES.length : i;
  };
  const all = (await getProducts()).sort((a, b) => rank(a.category) - rank(b.category) || a.sort - b.sort);
  const menu = CATEGORIES.filter((cat) => all.some((p) => p.category === cat.value));
  const active = menu.find((cat) => cat.value === c)?.value;
  const products = active ? all.filter((p) => p.category === active) : all;
  const tab = (on: boolean) =>
    `border-b pb-1 transition-colors ${on ? 'border-ink text-ink' : 'border-transparent text-ink-faint hover:text-ink'}`;

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="font-display text-3xl sm:text-4xl">Shop</h1>
      {!checkoutEnabled && (
        <p className="mt-2 text-sm text-ink-soft">
          {l === 'ko'
            ? '주문은 와츠앱 대화로 진행됩니다.'
            : l === 'ar'
              ? 'تتم الطلبات عبر محادثة واتساب.'
              : 'Orders are placed through a WhatsApp conversation.'}
        </p>
      )}
      {menu.length > 1 && (
        <nav className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm uppercase tracking-widest">
          <Link href={`/${l}/shop`} className={tab(!active)} aria-current={!active ? 'page' : undefined}>
            {l === 'ko' ? '전체' : l === 'ar' ? 'الكل' : 'All'}
          </Link>
          {menu.map((cat) => (
            <Link
              key={cat.value}
              href={`/${l}/shop?c=${cat.value}`}
              className={tab(active === cat.value)}
              aria-current={active === cat.value ? 'page' : undefined}
            >
              {pick(cat.label, l)}
            </Link>
          ))}
        </nav>
      )}
      {products.length === 0 ? (
        <p className="mt-16 text-center text-ink-faint">{t('no_results', l)}</p>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} locale={l} />
          ))}
        </div>
      )}
    </div>
  );
}
