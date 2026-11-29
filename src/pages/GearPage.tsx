import { ExternalLink, PackageOpen, Search, X } from 'lucide-react';
import { AffiliateButton } from '@/components/Layout';
import { useSupabaseQuery } from '@/hooks/useSupabaseQuery';
import type { Product } from '@/lib/types';
import { useMemo, useState } from 'react';

export function GearPage() {
  const { data: products, loading, error } = useSupabaseQuery<Product>('products', '*', {
    column: 'sort_order',
    ascending: true,
  });

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [search, setSearch] = useState<string>('');
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.category)))],
    [products],
  );
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (activeCategory !== 'All' && p.category !== activeCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, activeCategory, search]);
  const isFiltered = activeCategory !== 'All' || search.trim() !== '';

  return (
    <main className="mx-auto max-w-6xl px-4 py-16">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-50">Gear &amp; Deals</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Radios, antennas, and accessories I actually use and recommend. Links may be affiliate
          links — they cost you nothing extra and help support the site.
        </p>
      </header>

      <div className="mb-4 flex items-center gap-3">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search radios, antennas, accessories…"
            className="w-full rounded-full border border-slate-700 bg-slate-900 py-2.5 pl-10 pr-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
          />
          {search !== '' && (
            <button
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition-colors hover:text-slate-300"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setActiveCategory(c)}
            className={
              'rounded-full px-4 py-1.5 text-sm font-medium transition-colors ' +
              (activeCategory === c
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-800 text-slate-300 ring-1 ring-slate-700 hover:bg-slate-700')
            }
          >
            {c}
          </button>
        ))}
      </div>

      {loading && <p className="text-slate-400">Loading gear…</p>}
      {error && (
        <p className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300 ring-1 ring-red-500/30">
          Couldn&apos;t load gear right now. {error}
        </p>
      )}
      {!loading && !error && visible.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-700 p-12 text-center">
          <PackageOpen className="mx-auto h-10 w-10 text-slate-600" />
          <p className="mt-4 text-slate-400">
            {isFiltered
              ? 'No gear matches your search — try a different term or category.'
              : 'No gear in this category yet — check back soon.'}
          </p>
          {isFiltered && (
            <button
              onClick={() => {
                setSearch('');
                setActiveCategory('All');
              }}
              className="mt-4 text-sm font-medium text-amber-400 hover:text-amber-300"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {visible.length > 0 && (
        <p className="mb-4 text-xs text-slate-500">
          Showing {visible.length} of {products.length} items
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p) => (
          <article
            key={p.id}
            className="flex flex-col rounded-xl border border-slate-800 bg-slate-900 p-5 transition-colors hover:border-amber-500/40"
          >
            {p.image_url ? (
              <img
                src={p.image_url}
                alt={p.name}
                className="mb-4 aspect-video w-full rounded-lg object-cover"
              />
            ) : (
              <div className="mb-4 flex aspect-video w-full items-center justify-center rounded-lg bg-slate-800/60">
                <ExternalLink className="h-8 w-8 text-slate-600" />
              </div>
            )}
            <span className="text-xs font-medium uppercase tracking-wider text-amber-400/80">
              {p.category}
            </span>
            <h2 className="mt-2 font-semibold text-slate-100">{p.name}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">{p.description}</p>
            <div className="mt-4 flex items-center justify-between">
              {p.price && <span className="font-semibold text-amber-400">{p.price}</span>}
              <AffiliateButton url={p.affiliate_url} label="View deal" />
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
