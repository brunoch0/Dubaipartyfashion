import { boundedString, clientIp, rateLimited, readJsonObject, validEmail } from '@/lib/api-guard';
import { EMIRATES, shippingFee } from '@/lib/catalog';
import { pick } from '@/lib/i18n';
import { checkoutEnabled, orderRef, ziina, type OrderItem } from '@/lib/orders';
import { supabase } from '@/lib/supabase';
import { supabaseAdmin } from '@/lib/supabase-admin';
import type { Product } from '@/lib/types';

/** Create a pending order (prices from DB, never the client) and a Ziina hosted payment page for it. */
export async function POST(request: Request) {
  if (!checkoutEnabled) return Response.json({ error: 'disabled' }, { status: 503 });
  const body = await readJsonObject(request);
  if (!body) return Response.json({ error: 'invalid_json' }, { status: 400 });
  if (rateLimited(clientIp(request))) return Response.json({ error: 'rate_limited' }, { status: 429 });

  const name = boundedString(body.name, 120);
  const phone = boundedString(body.phone, 40);
  const address = boundedString(body.address, 500);
  const emirate = EMIRATES.find((e) => e === body.emirate);
  const email = body.email ? validEmail(body.email) : null;
  const note = body.note ? boundedString(body.note, 500) : null;
  const locale = ['ko', 'en', 'ar'].includes(body.locale as string) ? (body.locale as string) : 'en';
  const raw = body.items;
  if (!name || !phone || !address || !emirate || (body.email && !email) || (body.note && !note)) {
    return Response.json({ error: 'validation' }, { status: 400 });
  }
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 20) {
    return Response.json({ error: 'validation' }, { status: 400 });
  }

  const slugs = [...new Set(raw.map((i) => String(i?.slug ?? '')))];
  const { data: products } = await supabase
    .from('products')
    .select('slug,title,price_aed,sizes,status')
    .in('slug', slugs);
  const bySlug = new Map((products as Product[] | null)?.map((p) => [p.slug, p]));

  const items: OrderItem[] = [];
  for (const i of raw) {
    const p = bySlug.get(String(i?.slug));
    const qty = Number(i?.qty);
    const size = typeof i?.size === 'string' ? i.size : '';
    const sizeOk = p && (p.sizes.length === 0 ? size === '' : p.sizes.includes(size));
    if (!p || p.status !== 'published' || p.price_aed == null || !sizeOk || !Number.isInteger(qty) || qty < 1 || qty > 10) {
      return Response.json({ error: 'unavailable', slug: i?.slug }, { status: 409 });
    }
    items.push({ slug: p.slug, title: pick(p.title, 'en'), size, qty, price_aed: Number(p.price_aed) });
  }

  const subtotal = items.reduce((s, i) => s + i.price_aed * i.qty, 0);
  const shipping = shippingFee(emirate, subtotal);
  const total = subtotal + shipping;

  const { data: order, error } = await supabaseAdmin
    .from('orders')
    .insert({ name, phone, email, emirate, address, note, items, locale, subtotal_aed: subtotal, shipping_aed: shipping, total_aed: total })
    .select('id,no')
    .single();
  if (error || !order) {
    console.error('[checkout] insert failed', error?.code, error?.message);
    return Response.json({ error: 'server' }, { status: 500 });
  }

  const origin = new URL(request.url).origin;
  const back = `${origin}/${locale}/checkout`;
  try {
    const intent = await ziina<{ id: string; redirect_url: string }>('/payment_intent', {
      method: 'POST',
      body: JSON.stringify({
        amount: Math.round(total * 100),
        currency_code: 'AED',
        message: `Bellinagrigia ${orderRef(order.no)}: ${items.map((i) => `${i.title}${i.size ? ` (${i.size})` : ''} x${i.qty}`).join(', ')}`.slice(0, 250),
        success_url: `${back}/done?o=${order.id}${body.source === 'cart' ? '&cart=1' : ''}`,
        cancel_url: back,
        failure_url: back,
        operation_id: order.id,
        test: process.env.ZIINA_TEST === '1',
      }),
    });
    await supabaseAdmin.from('orders').update({ ziina_id: intent.id }).eq('id', order.id);
    return Response.json({ url: intent.redirect_url });
  } catch (e) {
    console.error('[checkout] ziina failed', e);
    await supabaseAdmin.from('orders').update({ status: 'cancelled' }).eq('id', order.id);
    return Response.json({ error: 'payment' }, { status: 502 });
  }
}
