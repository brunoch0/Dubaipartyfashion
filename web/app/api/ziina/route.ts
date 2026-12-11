import { confirmPaid } from '@/lib/orders';

/** Ziina webhook. The body is only a hint: confirmPaid re-reads the intent from Ziina with our key. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const id = body?.event === 'payment_intent.status.updated' ? body?.data?.id : null;
  if (typeof id === 'string' && /^[\w-]{1,64}$/.test(id)) {
    try {
      await confirmPaid(id);
    } catch (e) {
      console.error('[ziina webhook]', e);
      return new Response('retry', { status: 500 });
    }
  }
  return new Response('ok');
}
