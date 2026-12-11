import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale, pick, type Locale } from '@/lib/i18n';
import { t } from '@/lib/dictionary';
import { getProduct, getWhatsApp } from '@/lib/content';
import { toSlug } from '@/lib/catalog';
import { checkoutEnabled } from '@/lib/orders';
import Gallery from '@/components/Gallery';
import Markdown from '@/components/Markdown';
import OrderPanel from '@/components/OrderPanel';
import Impression from '@/components/Impression';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  if (!isLocale(locale)) return {};
  const l = locale as Locale;
  const data = await getProduct(slug);
  if (!data) return {};
  return {
    title: pick(data.product.title, l),
    description: pick(data.product.summary, l),
    openGraph: { images: data.product.cover_image ? [data.product.cover_image] : undefined },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;

  const data = await getProduct(slug);
  if (!data) {
    // old links with spaces/quotes → cleaned slug
    const clean = toSlug(slug);
    if (clean && clean !== slug && (await getProduct(clean))) permanentRedirect(`/${l}/shop/${clean}`);
    notFound();
  }
  const { product, images } = data;
  const whatsapp = await getWhatsApp();

  const soldout = product.status === 'soldout';
  return (
    <Impression event="product_detail_view" props={{ productSlug: product.slug }}>
      <div className="mx-auto max-w-6xl px-6 py-16">
        <Link href={`/${l}/shop`} className="text-xs uppercase tracking-widest text-ink-faint hover:text-ink">
          ← {t('back_to_list', l)}
        </Link>

        <div className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <Gallery images={images} locale={l} columns={1} />
          </div>

          <div>
            {pick(product.badge, l) && (
              <p className="text-[0.65rem] uppercase tracking-[0.2em] text-ink-faint">
                {pick(product.badge, l)}
              </p>
            )}
            <h1 className="mt-2 font-display text-3xl sm:text-4xl">{pick(product.title, l)}</h1>
            {product.price_aed !== null && (
              <p className="mt-3 text-xl">
                AED {Number(product.price_aed).toLocaleString()}
                {product.compare_price_aed ? (
                  <s className="ms-3 text-base text-ink-faint">
                    AED {Number(product.compare_price_aed).toLocaleString()}
                  </s>
                ) : null}
              </p>
            )}
            {pick(product.summary, l) && (
              <p className="mt-4 text-ink-soft">{pick(product.summary, l)}</p>
            )}

            {soldout ? (
              <p className="mt-8 border border-line bg-surface-muted px-6 py-4 text-center text-sm uppercase tracking-widest text-ink-soft">
                Sold out
              </p>
            ) : (
              <OrderPanel
                locale={l}
                slug={product.slug}
                titleEn={pick(product.title, 'en')}
                pageUrl={`https://bellinagrigia.com/${l}/shop/${encodeURIComponent(product.slug)}`}
                whatsapp={whatsapp}
                sizes={product.sizes}
                paymentLink={product.payment_link}
                checkout={checkoutEnabled}
              />
            )}

            {pick(product.details, l) && (
              <div className="mt-10 border-t border-line pt-8">
                <Markdown>{pick(product.details, l)}</Markdown>
              </div>
            )}
          </div>
        </div>
      </div>
    </Impression>
  );
}
