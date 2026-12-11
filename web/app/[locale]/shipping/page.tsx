import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale, pick, type Locale, type MLText } from '@/lib/i18n';
import Markdown from '@/components/Markdown';

// ponytail: policy copy lives in code; move to site_content if the partner needs to edit it herself
const SHIPPING_TITLE: MLText = { en: 'Shipping & Returns', ko: '배송·교환·환불 안내', ar: 'الشحن والاستبدال والاسترجاع' };

const BODY: MLText = {
  ko: `## 배송
- 배송 지역: UAE 전 지역
- 배송비: 두바이 15 AED, 그 외 에미리트 30 AED
- 300 AED 이상 주문 시 무료 배송

## 교환·환불
- 교환: 상품 수령 후 7일 이내
- 환불: 상품 수령 후 3일 이내
- 착용하지 않고 택이 부착된 상품만 교환·환불 가능합니다.
- 세일 상품은 교환·환불이 불가합니다.
- 교환·환불 문의는 와츠앱으로 연락 주세요.`,
  en: `## Shipping
- We deliver across the UAE.
- Delivery fee: Dubai 15 AED, other emirates 30 AED.
- Free delivery on orders of 300 AED or more.

## Exchanges & Refunds
- Exchanges: within 7 days of delivery.
- Refunds: within 3 days of delivery.
- Items must be unworn with tags attached.
- Sale items cannot be exchanged or refunded.
- To request an exchange or refund, message us on WhatsApp.`,
  ar: `## الشحن
- نوصل إلى جميع أنحاء الإمارات.
- رسوم التوصيل: دبي 15 درهماً، وباقي الإمارات 30 درهماً.
- توصيل مجاني للطلبات بقيمة 300 درهم أو أكثر.

## الاستبدال والاسترجاع
- الاستبدال: خلال 7 أيام من الاستلام.
- استرداد المبلغ: خلال 3 أيام من الاستلام.
- يجب أن يكون المنتج غير ملبوس وبطاقته مثبتة.
- منتجات التخفيضات غير قابلة للاستبدال أو الاسترجاع.
- لطلب الاستبدال أو الاسترجاع، راسلنا عبر واتساب.`,
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: pick(SHIPPING_TITLE, locale as Locale) };
}

export default async function ShippingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-3xl sm:text-4xl">{pick(SHIPPING_TITLE, l)}</h1>
      <div className="mt-10">
        <Markdown>{pick(BODY, l)}</Markdown>
      </div>
    </div>
  );
}
