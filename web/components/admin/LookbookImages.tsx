'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase-browser';
import { ImageField, MLField } from './fields';
import type { LookbookImage } from '@/lib/types';

/** Caption editor: local draft while typing, one DB save when focus leaves the widget. */
function CaptionField({
  initial,
  onSave,
}: {
  initial: Record<string, string> | null;
  onSave: (v: Record<string, string>) => void;
}) {
  const [draft, setDraft] = useState<Record<string, string> | null>(initial);
  return (
    <div
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget)) return; // still inside (e.g. tab switch)
        if (draft && JSON.stringify(draft) !== JSON.stringify(initial ?? {})) onSave(draft);
      }}
    >
      <MLField
        field={{ name: 'caption', label: '캡션', type: 'ml' }}
        value={draft}
        onChange={setDraft}
      />
    </div>
  );
}

/** Image manager for a parent row (lookbook/product): add, caption, reorder, delete. */
export default function LookbookImages({
  lookbookId,
  table = 'lookbook_images',
  fkColumn = 'lookbook_id',
}: {
  lookbookId: string;
  table?: 'lookbook_images' | 'product_images';
  fkColumn?: 'lookbook_id' | 'product_id';
}) {
  const [images, setImages] = useState<LookbookImage[]>([]);
  const [newUrl, setNewUrl] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, count, error } = await supabaseBrowser
      .from(table)
      .select('*', { count: 'exact' })
      .eq(fkColumn, lookbookId)
      .order('sort');
    if (error) {
      alert(`이미지 목록 불러오기 실패: ${error.message}`);
      return; // keep whatever was on screen instead of showing an empty list
    }
    const rows = ((data as LookbookImage[]) ?? []).filter(
      (r) => typeof r?.id === 'string' && typeof r?.image_url === 'string' && typeof r?.sort === 'number'
    );
    if (count !== null && count > rows.length) {
      alert(`이미지 ${count}개 중 ${rows.length}개만 불러왔습니다. 새로고침 후 다시 확인해주세요.`);
    }
    setImages(rows);
  }, [lookbookId]);

  useEffect(() => {
    load();
  }, [load]);

  async function add() {
    if (!newUrl) return;
    const maxSort = images.reduce((m, i) => Math.max(m, i.sort), 0);
    const { error } = await supabaseBrowser.from(table).insert({
      [fkColumn]: lookbookId,
      image_url: newUrl,
      sort: maxSort + 1,
    });
    if (error) alert(`추가 실패: ${error.message}`);
    setNewUrl(null);
    load();
  }

  async function update(id: string, patch: Partial<LookbookImage>) {
    const { error } = await supabaseBrowser.from(table).update(patch).eq('id', id);
    if (error) alert(`저장 실패: ${error.message}`);
    load();
  }

  async function remove(id: string) {
    if (!confirm('이미지를 삭제할까요?')) return;
    const { error } = await supabaseBrowser.from(table).delete().eq('id', id);
    if (error) alert(`삭제 실패: ${error.message}`);
    load();
  }

  async function move(index: number, delta: number) {
    const target = images[index];
    const swap = images[index + delta];
    if (!target || !swap) return;
    const results = await Promise.all([
      supabaseBrowser.from(table).update({ sort: swap.sort }).eq('id', target.id),
      supabaseBrowser.from(table).update({ sort: target.sort }).eq('id', swap.id),
    ]);
    const err = results.find((r) => r.error)?.error;
    if (err) alert(`순서 변경 실패: ${err.message}`);
    load();
  }

  return (
    <div>
      <h2 className="font-display text-xl">이미지 ({images.length})</h2>

      <div className="mt-4 max-w-xl border border-line bg-surface p-4">
        <p className="mb-2 text-xs uppercase tracking-wide text-ink-soft">이미지 추가</p>
        <ImageField value={newUrl} onChange={setNewUrl} />
        <button
          onClick={add}
          disabled={!newUrl}
          className="mt-3 bg-ink px-5 py-2 text-sm text-accent-ink disabled:opacity-40"
        >
          추가
        </button>
      </div>

      <div className="mt-6 space-y-4">
        {images.map((img, i) => (
          <div key={img.id} className="flex gap-4 border border-line bg-surface p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.image_url} alt="" className="h-28 w-20 border border-line object-cover" />
            <div className="flex-1">
              <CaptionField
                initial={img.caption as Record<string, string> | null}
                onSave={(v) => update(img.id, { caption: v })}
              />
            </div>
            <div className="flex flex-col gap-1 text-xs">
              <button onClick={() => move(i, -1)} disabled={i === 0} className="border border-line px-2 py-1 disabled:opacity-30">↑</button>
              <button onClick={() => move(i, 1)} disabled={i === images.length - 1} className="border border-line px-2 py-1 disabled:opacity-30">↓</button>
              <button onClick={() => remove(img.id)} className="mt-2 text-red-700 underline">삭제</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
