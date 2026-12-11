import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale, type Locale } from '@/lib/i18n';
import { getWhatsApp } from '@/lib/content';
import { checkoutEnabled, confirmPaid, orderRef, type Order } from '@/lib/orders';
import { supabaseAdmin } from '@/lib/supabase-admin';
import ClearCart from '@/components/ClearCart';

export const metadata: Metadata = { title: 'Order', robots: { index: false } };

export default async function DonePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ o?: string; cart?: string }>;
}) {
  const { locale } = await params;
  const { o, cart } = await searchParams;
  if (!isLocale(locale) || !checkoutEnabled || !o || !/^[0-9a-f-]{36}$/.test(o)) notFound();
  const l = locale as Locale;

  const { data } = await supabaseAdmin.from('orders').select('*').eq('id', o).maybeSingle();
  let order = data as Order | null;
  if (!order) notFound();
  // Webhook may lag behind the redirect — confirm directly with Ziina
  if (order.status === 'pending' && order.ziina_id) order = (await confirmPaid(order.ziina_id).catch(() => null)) ?? order;
  const paid = order.status !== 'pending' && order.status !== 'cancelled';

  const ref = orderRef(order.no);
  const wa = `https://wa.me/${await getWhatsApp()}?text=${encodeURIComponent(
    `Hi Bellinagrigia! I just paid order ${ref} (${order.name}).`
  )}`;
  const T = (ko: string, en: string, ar: string) => (l === 'ko' ? ko : l === 'ar' ? ar : en);

  return (
    <div className="mx-auto max-w-xl px-6 py-16 text-center">
      {paid && cart === '1' && <ClearCart />}
      <h1 className="font-display text-3xl">
        {paid ? T('주문이 완료됐어요', 'Thank you — order received', 'شكراً — تم استلام طلبك') : T('결제 확인 중이에요', 'Confirming your payment', 'جارٍ تأكيد الدفع')}
      </h1>
      <p className="mt-3 text-ink-soft">
        {T('주문번호', 'Order number', 'رقم الطلب')} <b>{ref}</b> · AED {order.total_aed}
      </p>
      <ul className="mt-6 space-y-1 text-sm">
        {order.items.map((i) => (
          <li key={i.slug + i.size}>
            {i.title}
            {i.size ? ` / ${i.size}` : ''} × {i.qty}
          </li>
        ))}
      </ul>
      {paid ? (
        <>
          <p className="mt-8 text-sm text-ink-soft">
            {T(
              '아래 버튼으로 주문번호를 보내주시면 배송 일정을 바로 안내드릴게요.',
              'Send us your order number below and we’ll confirm delivery right away.',
              'أرسل لنا رقم طلبك أدناه وسنؤكد موعد التوصيل فوراً.'
            )}
          </p>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-4 block bg-ink px-8 py-4 text-sm uppercase tracking-widest text-accent-ink hover:opacity-85">
            {T('와츠앱으로 주문 확인 보내기', 'Send order confirmation on WhatsApp', 'أرسل تأكيد الطلب عبر واتساب')}
          </a>
        </>
      ) : (
        <p className="mt-8 text-sm text-ink-soft">
          {T('잠시 후 새로고침해 주세요. 문제가 있으면 와츠앱으로 문의해 주세요.', 'Please refresh in a moment. If anything looks wrong, message us on WhatsApp.', 'يرجى التحديث بعد لحظة. إذا كانت هناك مشكلة، راسلنا عبر واتساب.')}
        </p>
      )}
      <Link href={`/${l}/shop`} className="mt-8 inline-block text-xs uppercase tracking-widest text-ink-faint hover:text-ink">
        ← Shop
      </Link>
    </div>
  );
}
