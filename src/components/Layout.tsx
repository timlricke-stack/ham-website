import { Anchor, ExternalLink, MapPin } from 'lucide-react';

export function SiteHeader({ route, navigate }: { route: string; navigate: (r: string) => void }) {
  const links = [
    { path: '/', label: 'Home' },
    { path: '/gear', label: 'Gear & Deals' },
    { path: '/blog', label: 'Blog' },
    { path: '/activities', label: 'Activities' },
    { path: '/equipment', label: 'My Shack' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-amber-500/20 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-left"
          aria-label="Go to home"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1 ring-1 ring-amber-500/40 sm:h-12 sm:w-12">
            <img
              src="/logo-thumb-page-1.png"
              alt="ABOH ham radio logo"
              className="h-full w-full object-contain"
            />
          </span>
          <span className="leading-tight">
            <span className="block font-semibold tracking-wide text-slate-50">Ham Shack HQ</span>
            <span className="block text-xs text-slate-400">Amateur radio reviews & adventures</span>
          </span>
        </button>

        <nav className="flex items-center gap-1 sm:gap-2">
          {links.map((l) => {
            const active = route === l.path;
            return (
              <button
                key={l.path}
                onClick={() => navigate(l.path)}
                className={
                  'rounded-md px-3 py-2 text-sm font-medium transition-colors ' +
                  (active
                    ? 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/40'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-amber-300')
                }
              >
                {l.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ navigate }: { navigate: (r: string) => void }) {
  return (
    <footer className="mt-16 border-t border-amber-500/20 bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <Anchor className="h-4 w-4 text-amber-400" />
            <span className="text-sm text-slate-400">
              Ham Shack HQ — 73, and thanks for stopping by.
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Some links on this site are affiliate links. As an affiliate, we may earn a commission
            on qualifying purchases at no extra cost to you.
            <button
              onClick={() => navigate('/admin')}
              className="ml-2 text-slate-600 transition-colors hover:text-amber-400"
            >
              Site admin
            </button>
          </p>
        </div>
      </div>
    </footer>
  );
}

export function ActivityBadge({ type }: { type: string }) {
  const isPota = type === 'POTA';
  return (
    <span
      className={
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ' +
        (isPota
          ? 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/40'
          : 'bg-sky-500/10 text-sky-300 ring-sky-500/40')
      }
    >
      <MapPin className="h-3 w-3" />
      {type}
    </span>
  );
}

export function AffiliateButton({ url, label }: { url: string | null; label: string }) {
  return (
    <a
      href={url && url !== '#' ? url : '#'}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        if (!url || url === '#') e.preventDefault();
      }}
      className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400"
    >
      {label}
      <ExternalLink className="h-4 w-4" />
    </a>
  );
}
