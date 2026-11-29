import { CalendarDays, MapPin, Mountain, RadioTower } from 'lucide-react';
import { ActivityBadge } from '@/components/Layout';
import { useSupabaseQuery } from '@/hooks/useSupabaseQuery';
import type { Activity } from '@/lib/types';

function formatDate(date: string | null) {
  if (!date) return '';
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function ActivitiesPage() {
  const { data: activities, loading, error } = useSupabaseQuery<Activity>(
    'activities',
    '*',
    { column: 'activity_date', ascending: false },
  );

  const totalContacts = activities.reduce((sum, a) => sum + (a.contacts_made ?? 0), 0);
  const potaCount = activities.filter((a) => a.activity_type === 'POTA').length;

  return (
    <main className="mx-auto max-w-4xl px-4 py-16">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-50">Field Activities</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Parks on the Air, Summits on the Air, and other portable operating adventures — logs,
          photos, and stories from the field.
        </p>
      </header>

      {/* Stats */}
      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Activations logged', value: activities.length, icon: Mountain },
          { label: 'POTA activations', value: potaCount, icon: MapPin },
          { label: 'Total contacts', value: totalContacts, icon: RadioTower },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-center"
          >
            <s.icon className="mx-auto h-5 w-5 text-amber-400" />
            <p className="mt-2 text-2xl font-bold text-slate-50">{s.value}</p>
            <p className="text-xs uppercase tracking-wider text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      {loading && <p className="text-slate-400">Loading activations…</p>}
      {error && (
        <p className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300 ring-1 ring-red-500/30">
          Couldn&apos;t load activations right now. {error}
        </p>
      )}
      {!loading && !error && activities.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-700 p-12 text-center">
          <Mountain className="mx-auto h-10 w-10 text-slate-600" />
          <p className="mt-4 text-slate-400">No activations logged yet — the next one is coming.</p>
        </div>
      )}

      <div className="space-y-5">
        {activities.map((a) => (
          <article
            key={a.id}
            className="rounded-xl border border-slate-800 bg-slate-900 p-6 transition-colors hover:border-amber-500/40"
          >
            <div className="flex flex-wrap items-center gap-3">
              <ActivityBadge type={a.activity_type} />
              {a.park_reference && (
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 font-mono text-xs text-slate-300">
                  {a.park_reference}
                </span>
              )}
              {a.activity_date && (
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {formatDate(a.activity_date)}
                </span>
              )}
            </div>
            <h2 className="mt-3 text-xl font-semibold text-slate-100">{a.title}</h2>
            {a.location && (
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-400">
                <MapPin className="h-3.5 w-3.5" />
                {a.location}
              </p>
            )}
            {a.description && (
              <p className="mt-3 text-sm leading-relaxed text-slate-400">{a.description}</p>
            )}
            <div className="mt-4 flex items-center gap-2 text-sm">
              <RadioTower className="h-4 w-4 text-emerald-400" />
              <span className="font-semibold text-emerald-300">
                {a.contacts_made ?? 0} contacts
              </span>
            </div>
          </article>
        ))}
      </div>

      <section className="mt-16">
        <div className="mb-5">
          <h2 className="text-2xl font-bold text-slate-50">QRZ Logbook</h2>
          <p className="mt-2 text-sm text-slate-400">
            Latest contacts from the AB0H logbook, powered by QRZ.com.
          </p>
        </div>
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-white shadow-xl shadow-black/20">
          <iframe
            title="AB0H QRZ.com logbook statistics"
            src="https://logbook.qrz.com/lbstat/AB0H/"
            width="640"
            height="500"
            loading="lazy"
            scrolling="yes"
            className="block h-[500px] w-full border-0"
          />
        </div>
      </section>
    </main>
  );
}
