import { Antenna, BookOpen, ExternalLink, Mountain, Radio, Signal } from 'lucide-react';
import { ActivityBadge } from '@/components/Layout';
import { useSupabaseQuery } from '@/hooks/useSupabaseQuery';
import type { Activity, BlogPost, Product } from '@/lib/types';

export function HomePage({ navigate }: { navigate: (r: string) => void }) {
  const { data: featured } = useSupabaseQuery<Product>('products', '*', {
    column: 'sort_order',
    ascending: true,
  });
  const { data: posts } = useSupabaseQuery<BlogPost>(
    'blog_posts',
    '*',
    { column: 'published_at', ascending: false },
    [{ column: 'is_draft', value: 'false' }],
  );
  const { data: activities } = useSupabaseQuery<Activity>('activities', '*', {
    column: 'activity_date',
    ascending: false,
  });

  const featuredProducts = featured.filter((p) => p.featured).slice(0, 3);
  const latestPost = posts[0];
  const latestActivities = activities.slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-amber-500/20">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 25% 25%, #f59e0b 0, transparent 40%), radial-gradient(circle at 75% 75%, #0ea5e9 0, transparent 40%)',
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 py-20 text-center sm:py-28">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300 ring-1 ring-amber-500/40">
            <Signal className="h-3.5 w-3.5" />
            CQ CQ CQ — welcome, operators
          </p>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl">
            Gear reviews, field adventures, and everything{' '}
            <span className="text-amber-400">amateur radio</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
            Honest takes on radios and antennas, stories from the field, and a growing library of
            articles for hams of every license class.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => navigate('/gear')}
              className="inline-flex items-center gap-2 rounded-md bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400"
            >
              <Antenna className="h-4 w-4" />
              Browse recommended gear
            </button>
            <button
              onClick={() => navigate('/activities')}
              className="inline-flex items-center gap-2 rounded-md bg-slate-800 px-6 py-3 text-sm font-semibold text-slate-100 ring-1 ring-slate-700 transition-colors hover:bg-slate-700"
            >
              <Mountain className="h-4 w-4" />
              See my activations
            </button>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-16">
        {/* Featured gear */}
        <section>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-50">Featured gear</h2>
            <button
              onClick={() => navigate('/gear')}
              className="inline-flex items-center gap-1 text-sm font-medium text-amber-400 hover:text-amber-300"
            >
              All gear <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5 transition-colors hover:border-amber-500/40"
              >
                <span className="text-xs font-medium uppercase tracking-wider text-amber-400/80">
                  {p.category}
                </span>
                <h3 className="mt-2 font-semibold text-slate-100">{p.name}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-400">
                  {p.description}
                </p>
                {p.price && <p className="mt-3 font-semibold text-amber-400">{p.price}</p>}
              </div>
            ))}
            {featuredProducts.length === 0 && (
              <p className="text-sm text-slate-500">Gear picks coming soon.</p>
            )}
          </div>
        </section>

        {/* Latest from the blog */}
        <section className="mt-16">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-50">Latest from the blog</h2>
            <button
              onClick={() => navigate('/blog')}
              className="inline-flex items-center gap-1 text-sm font-medium text-amber-400 hover:text-amber-300"
            >
              All posts <BookOpen className="h-3.5 w-3.5" />
            </button>
          </div>
          {latestPost ? (
            <button
              onClick={() => navigate(`/blog/${latestPost.slug}`)}
              className="block w-full rounded-xl border border-slate-800 bg-slate-900 p-6 text-left transition-colors hover:border-amber-500/40"
            >
              <span className="text-xs font-medium uppercase tracking-wider text-amber-400/80">
                {latestPost.category}
              </span>
              <h3 className="mt-2 text-xl font-semibold text-slate-100">{latestPost.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{latestPost.excerpt}</p>
            </button>
          ) : (
            <p className="text-sm text-slate-500">First article coming soon.</p>
          )}
        </section>

        {/* Recent activities */}
        <section className="mt-16">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-50">Recent activations</h2>
            <button
              onClick={() => navigate('/activities')}
              className="inline-flex items-center gap-1 text-sm font-medium text-amber-400 hover:text-amber-300"
            >
              All activities <Mountain className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-4">
            {latestActivities.map((a) => (
              <div
                key={a.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-slate-100">{a.title}</h3>
                    <ActivityBadge type={a.activity_type} />
                  </div>
                  <p className="mt-1 text-sm text-slate-400">{a.location}</p>
                </div>
                {a.contacts_made != null && (
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Radio className="h-4 w-4 text-emerald-400" />
                    {a.contacts_made} contacts
                  </div>
                )}
              </div>
            ))}
            {latestActivities.length === 0 && (
              <p className="text-sm text-slate-500">No activations logged yet.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
