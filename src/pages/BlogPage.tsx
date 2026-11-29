import { CalendarDays, Newspaper } from 'lucide-react';
import { useSupabaseQuery } from '@/hooks/useSupabaseQuery';
import type { BlogPost } from '@/lib/types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function BlogListPage({ navigate }: { navigate: (r: string) => void }) {
  const { data: posts, loading, error } = useSupabaseQuery<BlogPost>(
    'blog_posts',
    '*',
    { column: 'published_at', ascending: false },
    [{ column: 'is_draft', value: 'false' }],
  );

  return (
    <main className="mx-auto max-w-4xl px-4 py-16">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-50">Blog</h1>
        <p className="mt-2 text-slate-400">
          Articles on operating, gear, antennas, and life behind the microphone.
        </p>
      </header>

      {loading && <p className="text-slate-400">Loading articles…</p>}
      {error && (
        <p className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300 ring-1 ring-red-500/30">
          Couldn&apos;t load articles right now. {error}
        </p>
      )}
      {!loading && !error && posts.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-700 p-12 text-center">
          <Newspaper className="mx-auto h-10 w-10 text-slate-600" />
          <p className="mt-4 text-slate-400">No articles yet — the first one is being written.</p>
        </div>
      )}

      <div className="space-y-5">
        {posts.map((post) => (
          <button
            key={post.id}
            onClick={() => navigate(`/blog/${post.slug}`)}
            className="block w-full rounded-xl border border-slate-800 bg-slate-900 p-6 text-left transition-colors hover:border-amber-500/40"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-300 ring-1 ring-amber-500/40">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <CalendarDays className="h-3.5 w-3.5" />
                {formatDate(post.published_at)}
              </span>
            </div>
            <h2 className="mt-3 text-xl font-semibold text-slate-100">{post.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{post.excerpt}</p>
            <span className="mt-4 inline-block text-sm font-medium text-amber-400 hover:text-amber-300">
              Read article →
            </span>
          </button>
        ))}
      </div>
    </main>
  );
}

export function BlogPostPage({ slug, navigate }: { slug: string; navigate: (r: string) => void }) {
  const { data: posts, loading, error } = useSupabaseQuery<BlogPost>('blog_posts', '*', {
    column: 'published_at',
    ascending: false,
  });

  const post = posts.find((p) => p.slug === slug);

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <p className="text-slate-400">Loading article…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <p className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300 ring-1 ring-red-500/30">
          Couldn&apos;t load this article. {error}
        </p>
      </main>
    );
  }

  if (!post) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-slate-400">That article doesn&apos;t exist (or hasn&apos;t been published yet).</p>
        <button
          onClick={() => navigate('/blog')}
          className="mt-4 text-sm font-medium text-amber-400 hover:text-amber-300"
        >
          ← Back to the blog
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <button
        onClick={() => navigate('/blog')}
        className="text-sm font-medium text-amber-400 hover:text-amber-300"
      >
        ← Back to the blog
      </button>

      <article className="mt-8">
        <header>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-300 ring-1 ring-amber-500/40">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <CalendarDays className="h-3.5 w-3.5" />
              {formatDate(post.published_at)}
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mt-3 text-lg leading-relaxed text-slate-400">{post.excerpt}</p>
          )}
        </header>

        {post.cover_image_url && (
          <img
            src={post.cover_image_url}
            alt={post.title}
            className="mt-8 aspect-video w-full rounded-xl object-cover"
          />
        )}

        <div className="mt-8 space-y-4">
          {(post.body ?? '').split('\n').filter(Boolean).map((line, i) =>
            line.startsWith('## ') ? (
              <h2 key={i} className="pt-4 text-xl font-semibold text-slate-100">
                {line.replace('## ', '')}
              </h2>
            ) : (
              <p key={i} className="leading-relaxed text-slate-300">
                {line}
              </p>
            ),
          )}
        </div>
      </article>
    </main>
  );
}
