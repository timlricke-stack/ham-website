import { useMemo, useState } from 'react';
import { Antenna, BatteryCharging, Radio, Wrench } from 'lucide-react';
import { useSupabaseQuery } from '@/hooks/useSupabaseQuery';
import type { ShackEquipment } from '@/lib/types';

const typeIcons: Record<string, typeof Radio> = {
  Transceiver: Radio,
  Antenna: Antenna,
  'Portable Kit': BatteryCharging,
};

export function EquipmentPage() {
  const { data: equipment, loading, error } = useSupabaseQuery<ShackEquipment>(
    'shack_equipment',
    '*',
    { column: 'sort_order', ascending: true },
  );
  const [activeType, setActiveType] = useState('All');

  const types = useMemo(
    () => ['All', ...Array.from(new Set(equipment.map((e) => e.equipment_type)))],
    [equipment],
  );

  const visible = useMemo(
    () => (activeType === 'All' ? equipment : equipment.filter((e) => e.equipment_type === activeType)),
    [equipment, activeType],
  );

  const stats = [
    { label: 'Items in the shack', value: equipment.length },
    {
      label: 'Transceivers',
      value: equipment.filter((e) => e.equipment_type === 'Transceiver').length,
    },
    {
      label: 'Field ready',
      value: equipment.filter((e) => e.equipment_type === 'Portable Kit').length,
    },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-16">
      <header className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">The shack</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          The gear behind the signal
        </h1>
        <p className="mt-3 max-w-2xl text-slate-400">
          Every radio, antenna, and portable kit currently in service here — what it is, how it is
          set up, and how it performs on the air.
        </p>
      </header>

      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-center"
          >
            <p className="text-2xl font-bold text-slate-50">{s.value}</p>
            <p className="text-xs uppercase tracking-wider text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      {types.length > 2 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setActiveType(t)}
              className={
                'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ' +
                (activeType === t
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 ring-1 ring-slate-700 hover:bg-slate-700')
              }
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {loading && <p className="text-slate-400">Loading the shack inventory…</p>}
      {error && (
        <p className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300 ring-1 ring-red-500/30">
          Couldn&apos;t load the equipment list right now. {error}
        </p>
      )}
      {!loading && !error && visible.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-700 p-12 text-center">
          <Wrench className="mx-auto h-10 w-10 text-slate-600" />
          <p className="mt-4 text-slate-400">No equipment listed yet — check back soon.</p>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => {
          const Icon = typeIcons[item.equipment_type] ?? Wrench;
          return (
            <article
              key={item.id}
              className="group overflow-hidden rounded-xl border border-slate-800 bg-slate-900"
            >
              <div className="relative aspect-video overflow-hidden bg-slate-950">
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center">
                    <Icon className="h-10 w-10 text-slate-700" />
                  </span>
                )}
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 px-2.5 py-0.5 text-xs font-medium text-amber-300 ring-1 ring-amber-500/40 backdrop-blur">
                  <Icon className="h-3 w-3" />
                  {item.equipment_type}
                </span>
              </div>
              <div className="p-5">
                <h2 className="text-lg font-semibold text-slate-100">{item.name}</h2>
                {item.specs && (
                  <p className="mt-1 font-mono text-xs text-amber-400/90">{item.specs}</p>
                )}
                {item.description && (
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{item.description}</p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
