'use client';

import Link from 'next/link';
import { useState } from 'react';
import TrackedLink from './TrackedLink';
import { addToCart } from '@/lib/cart';
import { track } from '@/lib/analytics';
import type { Locale } from '@/lib/i18n';

/** Size picker + WhatsApp order / Ziina pay buttons on the product page. */
export default function OrderPanel({
  locale: l,
  slug,
  titleEn,
  pageUrl,
  whatsapp,
  sizes,
  paymentLink,
  checkout,
}: {
  locale: Locale;
  slug: string;
  titleEn: string;
  pageUrl: string;
  whatsapp: string;
  sizes: string[];
  paymentLink: string | null;
  /** site cart + card checkout live (Ziina API key set) */
  checkout: boolean;
}) {
  const [size, setSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const T = (ko: string, en: string, ar: string) => (l === 'ko' ? ko : l === 'ar' ? ar : en);
  const needSize = sizes.length > 0 && !size;

  const waText = [
    `Hi Bellinagrigia! I'd like to order: ${titleEn}`,
    size && `Size: ${size}`,
    pageUrl,
  ]
    .filter(Boolean)
    .join('\n');
  const waHref = `https://wa.me/${whatsapp}?text=${encodeURIComponent(waText)}`;

  const orderLabel =
    l === 'ko' ? '와츠앱으로 주문' : l === 'ar' ? 'اطلب عبر واتساب' : 'Order via WhatsApp';

  return (
    <>
      {sizes.length > 0 && (
        <div className="mt-6">
          <p className="mb-2 text-xs uppercase tracking-widest text-ink-faint">Size</p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={size === s}
                onClick={() => setSize(size === s ? null : s)}
                className={`min-w-12 border px-4 py-2 text-sm transition-colors ${
                  size === s ? 'border-ink bg-ink text-accent-ink' : 'border-line bg-surface hover:border-ink'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {checkout ? (
        <div className="mt-8 space-y-3">
          {needSize && <p className="text-xs text-ink-soft">{T('사이즈를 선택해 주세요', 'Please choose a size', 'يرجى اختيار المقاس')}</p>}
          <Link
            href={`/${l}/checkout?buy=${encodeURIComponent(slug)}&size=${encodeURIComponent(size ?? '')}`}
            aria-disabled={needSize}
            onClick={(e) => (needSize ? e.preventDefault() : track('buy_now_click', { productSlug: slug, size }))}
            className={`block bg-ink px-8 py-4 text-center text-sm uppercase tracking-widest text-accent-ink ${needSize ? 'opacity-40' : 'hover:opacity-85'}`}
          >
            {T('바로 구매', 'Buy now', 'اشترِ الآن')}
          </Link>
          <button
            type="button"
            disabled={needSize}
            onClick={() => {
              addToCart(slug, size ?? '');
              setAdded(true);
              track('add_to_cart', { productSlug: slug, size });
            }}
            className="block w-full border border-ink px-8 py-4 text-center text-sm uppercase tracking-widest hover:bg-surface disabled:opacity-40"
          >
            {T('장바구니 담기', 'Add to bag', 'أضف إلى الحقيبة')}
          </button>
          {added && (
            <p className="text-center text-xs">
              {T('장바구니에 담았어요 · ', 'Added · ', 'تمت الإضافة · ')}
              <Link href={`/${l}/checkout`} className="underline">
                {T('장바구니 보기', 'View bag', 'عرض الحقيبة')}
              </Link>
            </p>
          )}
          <TrackedLink
            href={waHref}
            newTab
            event="order_whatsapp_click"
            props={{ productSlug: slug, size }}
            className="block text-center text-xs uppercase tracking-widest text-ink-soft underline"
          >
            {T('와츠앱으로 문의하기', 'Ask us on WhatsApp', 'اسألنا عبر واتساب')}
          </TrackedLink>
        </div>
      ) : (
      <div className="mt-8 space-y-3">
        <TrackedLink
          href={waHref}
          newTab
          event="order_whatsapp_click"
          props={{ productSlug: slug, size }}
          className="block bg-ink px-8 py-4 text-center text-sm uppercase tracking-widest text-accent-ink hover:opacity-85"
        >
          {orderLabel}
        </TrackedLink>
        {paymentLink?.startsWith('https://') && (
          <>
            <TrackedLink
              href={paymentLink}
              newTab
              event="pay_link_click"
              props={{ productSlug: slug, size }}
              className="block border border-ink px-8 py-4 text-center text-sm uppercase tracking-widest hover:bg-surface"
            >
              {l === 'ko' ? '바로 결제하기' : l === 'ar' ? 'ادفع الآن' : 'Pay Now'}
            </TrackedLink>
            <p className="text-center text-xs text-ink-soft">
              {l === 'ko'
                ? '바로 결제 후, 와츠앱으로 색상·사이즈를 알려주세요'
                : l === 'ar'
                  ? 'بعد الدفع، أرسل لنا اللون والمقاس عبر واتساب'
                  : 'After paying, send us your colour & size on WhatsApp'}
            </p>
          </>
        )}
        <p className="text-center text-xs text-ink-faint">
          {l === 'ko'
            ? '수령·배송 방법은 와츠앱 대화에서 안내드려요'
            : l === 'ar'
              ? 'نرتب الاستلام والتوصيل عبر واتساب'
              : 'Pickup & delivery arranged in the WhatsApp chat'}
        </p>
      </div>
      )}
    </>
  );
}
