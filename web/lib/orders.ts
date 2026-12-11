import { supabaseAdmin } from './supabase-admin';

/** Site checkout turns on only once the partner's Ziina key and the Supabase secret key are set in Vercel. */
export const checkoutEnabled = Boolean(process.env.ZIINA_API_KEY && process.env.SUPABASE_SECRET_KEY);

export interface OrderItem {
  slug: string;
  title: string;
  size: string;
  qty: number;
  price_aed: number;
}

export interface Order {
  id: string;
  no: number;
  status: string;
  name: string;
  phone: string;
  email: string | null;
  emirate: string;
  address: string;
  note: string | null;
  items: OrderItem[];
  subtotal_aed: number;
  shipping_aed: number;
  total_aed: number;
  locale: string;
  ziina_id: string | null;
}

export const orderRef = (no: number) => `BG-${no}`;

export async function ziina<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`https://api-v2.ziina.com/api${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.ZIINA_API_KEY}`,
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`ziina ${path} ${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
}

/**
 * Ask Ziina (never trust the caller) whether the order's payment completed; if so flip
 * pending → paid exactly once and notify the shop. Safe to call from webhook and return page.
 */
export async function confirmPaid(ziinaId: string): Promise<Order | null> {
  const intent = await ziina<{ status: string }>(`/payment_intent/${encodeURIComponent(ziinaId)}`);
  if (intent.status !== 'completed') return null;
  const { data } = await supabaseAdmin
    .from('orders')
    .update({ status: 'paid', paid_at: new Date().toISOString() })
    .eq('ziina_id', ziinaId)
    .eq('status', 'pending')
    .select('*');
  const order = (data?.[0] as Order) ?? null;
  if (order) await notifyShop(order);
  return order;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Email the shop via Resend. Missing key = log only; the order is still saved and visible in admin. */
async function notifyShop(o: Order) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ORDER_NOTIFY_EMAIL;
  if (!key || !to) {
    console.error('[orders] notify skipped: RESEND_API_KEY / ORDER_NOTIFY_EMAIL not set', orderRef(o.no));
    return;
  }
  const lines = o.items.map((i) => `${esc(i.title)} / ${esc(i.size || '-')} × ${i.qty} — AED ${i.price_aed * i.qty}`);
  const html = `<h2>New paid order ${orderRef(o.no)}</h2>
<p>${lines.join('<br>')}</p>
<p>Subtotal AED ${o.subtotal_aed} · Shipping AED ${o.shipping_aed} · <b>Total AED ${o.total_aed}</b></p>
<p><b>${esc(o.name)}</b><br>${esc(o.phone)}${o.email ? `<br>${esc(o.email)}` : ''}<br>${esc(o.emirate)}<br>${esc(o.address)}</p>
${o.note ? `<p>Note: ${esc(o.note)}</p>` : ''}
<p>WhatsApp: https://wa.me/${o.phone.replace(/\D/g, '')}</p>`;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.ORDER_FROM_EMAIL ?? 'Bellinagrigia Orders <onboarding@resend.dev>',
      to,
      subject: `New order ${orderRef(o.no)} — AED ${o.total_aed}`,
      html,
    }),
  });
  if (!res.ok) console.error('[orders] notify failed', res.status, await res.text());
}
