'use client';

import Link from 'next/link';
import { useCart } from '@/lib/cart';

/** Header bag link — only appears once something is in the bag. */
export default function CartLink({ locale }: { locale: string }) {
  const n = useCart().reduce((s, i) => s + i.qty, 0);
  if (!n) return null;
  return (
    <Link href={`/${locale}/checkout`} className="text-sm font-medium text-ink hover:opacity-70">
      Bag ({n})
    </Link>
  );
}
