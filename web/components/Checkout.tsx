'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { setCart, useCart, type CartItem } from '@/lib/cart';
import { EMIRATES, shippingFee } from '@/lib/catalog';
import type { Locale } from '@/lib/i18n';

interface P {
  slug: string;
  title: string;
  cover: string | null;
  price: number;
  sizes: string[];
}

/** Cart (or a single "buy now" item) + delivery form → Ziina hosted payment page. */
export default function Checkout({
  locale: l,
  products,
  buyNow,
  whatsapp,
}: {
  locale: Locale;
  products: P[];
  buyNow: CartItem | null;
  whatsapp: string;
}) {
  const T = (ko: string, en: string, ar: string) => (l === 'ko' ? ko : l === 'ar' ? ar : en);
  const cart = useCart();
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const items = (buyNow ? [buyNow] : cart).filter((i) => bySlug.has(i.slug));
  const [emirate, setEmirate] = useState<string>('Dubai');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subtotal = items.reduce((s, i) => s + bySlug.get(i.slug)!.price * i.qty, 0);
  const shipping = shippingFee(emirate, subtotal);

  function changeQty(i: CartItem, qty: number) {
    setCart(cart.map((c) => (c.slug === i.slug && c.size === i.size ? { ...c, qty: Math.min(qty, 10) } : c)));
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...f, emirate, locale: l, items, source: buyNow ? 'buy' : 'cart' }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok && data.url) {
      window.location.assign(data.url);
      return;
    }
    setBusy(false);
    setError(
      data.error === 'unavailable'
        ? T('품절되었거나 바뀐 상품이 있어요. 장바구니를 확인해 주세요.', 'An item is no longer available. Please check your bag.', 'أحد المنتجات لم يعد متوفراً. يرجى مراجعة السلة.')
        : data.error === 'validation'
          ? T('입력 내용을 확인해 주세요.', 'Please check your details.', 'يرجى التحقق من بياناتك.')
          : T('결제창을 열지 못했어요. 잠시 후 다시 시도하거나 와츠앱으로 문의해 주세요.', 'Could not open payment. Try again or message us on WhatsApp.', 'تعذر فتح صفحة الدفع. حاول مرة أخرى أو راسلنا عبر واتساب.')
    );
  }

  const input = 'w-full border border-line bg-surface px-3 py-2 text-sm';

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-3xl">{buyNow ? T('바로 구매', 'Checkout', 'الدفع') : T('장바구니', 'Your bag', 'حقيبتك')}</h1>

      {items.length === 0 ? (
        <p className="mt-10 text-ink-soft">
          {T('장바구니가 비어 있어요.', 'Your bag is empty.', 'حقيبتك فارغة.')}{' '}
          <Link href={`/${l}/shop`} className="underline">
            Shop
          </Link>
        </p>
      ) : (
        <>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {items.map((i) => {
              const p = bySlug.get(i.slug)!;
              return (
                <li key={i.slug + i.size} className="flex items-center gap-4 py-4">
                  {p.cover && <Image src={p.cover} alt="" width={64} height={80} className="h-20 w-16 object-cover" />}
                  <div className="flex-1 text-sm">
                    <p>{p.title}</p>
                    <p className="text-ink-faint">
                      {i.size && `${i.size} · `}AED {p.price}
                    </p>
                  </div>
                  {buyNow ? (
                    <span className="text-sm">× {i.qty}</span>
                  ) : (
                    <div className="flex items-center gap-2 text-sm">
                      <button type="button" aria-label="−" onClick={() => changeQty(i, i.qty - 1)} className="h-8 w-8 border border-line">
                        −
                      </button>
                      <span className="w-5 text-center">{i.qty}</span>
                      <button type="button" aria-label="+" onClick={() => changeQty(i, i.qty + 1)} className="h-8 w-8 border border-line">
                        +
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          <form onSubmit={submit} className="mt-10 space-y-4">
            <input name="name" required maxLength={120} placeholder={T('이름', 'Full name', 'الاسم')} className={input} autoComplete="name" />
            <input name="phone" required maxLength={40} type="tel" placeholder={T('연락처 (와츠앱)', 'Phone (WhatsApp)', 'الهاتف (واتساب)')} className={input} autoComplete="tel" />
            <input name="email" type="email" maxLength={254} placeholder={T('이메일 (선택)', 'Email (optional)', 'البريد الإلكتروني (اختياري)')} className={input} autoComplete="email" />
            <select value={emirate} onChange={(e) => setEmirate(e.target.value)} className={input} aria-label="Emirate">
              {EMIRATES.map((e) => (
                <option key={e}>{e}</option>
              ))}
            </select>
            <textarea name="address" required maxLength={500} rows={3} placeholder={T('배송 주소', 'Delivery address', 'عنوان التوصيل')} className={input} autoComplete="street-address" />
            <textarea name="note" maxLength={500} rows={2} placeholder={T('요청사항 (선택)', 'Note (optional)', 'ملاحظة (اختياري)')} className={input} />

            <dl className="space-y-1 border-t border-line pt-4 text-sm">
              <div className="flex justify-between">
                <dt>{T('상품 금액', 'Subtotal', 'المجموع الفرعي')}</dt>
                <dd>AED {subtotal}</dd>
              </div>
              <div className="flex justify-between">
                <dt>{T('배송비', 'Delivery', 'التوصيل')}</dt>
                <dd>{shipping === 0 ? T('무료', 'Free', 'مجاني') : `AED ${shipping}`}</dd>
              </div>
              <div className="flex justify-between text-base font-medium">
                <dt>{T('합계', 'Total', 'الإجمالي')}</dt>
                <dd>AED {subtotal + shipping}</dd>
              </div>
            </dl>

            {error && <p className="text-sm text-red-700">{error}</p>}
            <button disabled={busy} className="block w-full bg-ink px-8 py-4 text-sm uppercase tracking-widest text-accent-ink hover:opacity-85 disabled:opacity-50">
              {busy ? '…' : T('카드로 결제하기', 'Pay by card', 'ادفع بالبطاقة')}
            </button>
            <p className="text-center text-xs text-ink-faint">
              {T('Ziina 보안 결제창으로 이동합니다', 'You’ll be taken to Ziina’s secure payment page', 'سيتم نقلك إلى صفحة الدفع الآمنة من Ziina')} ·{' '}
              <Link href={`/${l}/shipping`} className="underline">
                {T('배송·교환·환불', 'Shipping & Returns', 'الشحن والإرجاع')}
              </Link>{' '}
              ·{' '}
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="underline">
                {T('문의', 'Help', 'مساعدة')}
              </a>
            </p>
          </form>
        </>
      )}
    </div>
  );
}
