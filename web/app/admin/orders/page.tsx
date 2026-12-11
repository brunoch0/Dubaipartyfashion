'use client';

import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase-browser';
import type { Order } from '@/lib/orders';

const STATUS: Record<string, string> = {
  pending: '결제 대기',
  paid: '결제완료 · 발송 준비',
  shipped: '배송중',
  done: '완료',
  cancelled: '취소',
};

export default function OrdersPage() {
  const [rows, setRows] = useState<(Order & { created_at: string })[] | null>(null);
  const [showPending, setShowPending] = useState(false);

  useEffect(() => {
    supabaseBrowser
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(300)
      .then(({ data }) => setRows((data as (Order & { created_at: string })[]) ?? []));
  }, []);

  async function setStatus(id: string, status: string) {
    const { error } = await supabaseBrowser.from('orders').update({ status }).eq('id', id);
    if (error) return alert(`저장 실패: ${error.message}`);
    setRows((r) => r?.map((o) => (o.id === id ? { ...o, status } : o)) ?? null);
  }

  // unpaid checkouts (customer left the payment page) are noise unless asked for
  const list = rows?.filter((o) => showPending || (o.status !== 'pending' && o.status !== 'cancelled'));

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl">주문</h1>
        <label className="flex items-center gap-2 text-xs text-ink-soft">
          <input type="checkbox" checked={showPending} onChange={(e) => setShowPending(e.target.checked)} />
          결제 안 된 주문도 보기
        </label>
      </div>
      <div className="mt-6 space-y-3">
        {list === undefined ? (
          <p className="text-sm text-ink-faint">불러오는 중…</p>
        ) : list.length === 0 ? (
          <p className="text-sm text-ink-faint">아직 주문이 없습니다.</p>
        ) : (
          list.map((o) => (
            <div key={o.id} className="border border-line bg-surface p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">
                  BG-{o.no} · AED {o.total_aed}
                  <span className="ms-2 text-xs text-ink-faint">{new Date(o.created_at).toLocaleString('ko-KR')}</span>
                </p>
                <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)} className="border border-line px-2 py-1 text-xs">
                  {Object.entries(STATUS).map(([v, label]) => (
                    <option key={v} value={v}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <ul className="mt-2">
                {o.items.map((i) => (
                  <li key={i.slug + i.size}>
                    {i.title} / {i.size || '-'} × {i.qty}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-ink-soft">
                {o.name} ·{' '}
                <a href={`https://wa.me/${o.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="underline">
                  {o.phone}
                </a>
                {o.email && ` · ${o.email}`}
                <br />
                {o.emirate} · {o.address}
                {o.note && (
                  <>
                    <br />
                    요청: {o.note}
                  </>
                )}
                <br />
                배송비 AED {o.shipping_aed}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
