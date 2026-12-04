import Link from 'next/link';

/** Branded 404 inside the locale layout (bad slugs, removed products, stale links). */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-32 text-center">
      <p className="text-xs uppercase tracking-[0.25em] text-ink-faint">404</p>
      <h1 className="mt-3 font-display text-3xl">Page not found · 페이지를 찾을 수 없습니다</h1>
      <p className="mt-4 text-sm text-ink-soft">
        The link may be outdated. · 링크가 변경되었거나 삭제된 페이지입니다.
      </p>
      <Link
        href="/en"
        className="mt-8 inline-block border-b border-ink pb-0.5 text-sm uppercase tracking-widest hover:opacity-70"
      >
        Home
      </Link>
    </div>
  );
}
