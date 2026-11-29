import { useState } from 'react';
import { CheckCircle2, Loader2, Plus, Trash2, X } from 'lucide-react';
import { adminRpc } from '@/lib/adminApi';
import type { ShackEquipment } from '@/lib/types';

const inputClasses =
  'w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none';
const labelClasses = 'mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400';

const equipmentTypes = ['Transceiver', 'Antenna', 'Portable Kit', 'Power', 'Accessory', 'Other'];

function Feedback({ error, saved }: { error: string | null; saved: boolean }) {
  if (error) {
    return (
      <p className="flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300 ring-1 ring-red-500/30">
        <X className="h-4 w-4" /> {error}
      </p>
    );
  }
  if (saved) {
    return (
      <p className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300 ring-1 ring-emerald-500/30">
        <CheckCircle2 className="h-4 w-4" /> Saved.
      </p>
    );
  }
  return null;
}

export function AdminEquipmentTab({
  password,
  items,
  reload,
}: {
  password: string;
  items: ShackEquipment[];
  reload: () => void;
}) {
  const [form, setForm] = useState({
    name: '',
    equipment_type: 'Transceiver',
    description: '',
    image_url: '',
    specs: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function save() {
    if (!form.name.trim()) {
      setError('Equipment name is required.');
      return;
    }
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await adminRpc('admin_create_equipment', {
        password,
        p_name: form.name,
        p_equipment_type: form.equipment_type,
        p_description: form.description.trim() || null,
        p_image_url: form.image_url.trim() || null,
        p_specs: form.specs.trim() || null,
        p_sort_order: null,
      });
      setForm({
        name: '',
        equipment_type: 'Transceiver',
        description: '',
        image_url: '',
        specs: '',
      });
      setSaved(true);
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm('Remove this item from My Shack?')) return;
    setDeletingId(id);
    try {
      await adminRpc('admin_delete_row', { password, p_table: 'shack_equipment', p_id: id });
      reload();
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Delete failed. Please try again.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
      <section>
        <h3 className="mb-4 font-semibold text-slate-100">Add equipment</h3>
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div>
            <label className={labelClasses}>Name *</label>
            <input
              className={inputClasses}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Yaesu FT-891"
            />
          </div>
          <div>
            <label className={labelClasses}>Type</label>
            <select
              className={inputClasses}
              value={form.equipment_type}
              onChange={(e) => setForm({ ...form, equipment_type: e.target.value })}
            >
              {equipmentTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClasses}>Key specs</label>
            <input
              className={inputClasses}
              value={form.specs}
              onChange={(e) => setForm({ ...form, specs: e.target.value })}
              placeholder="100 W · HF + 6 m · 160–6 m"
            />
          </div>
          <div>
            <label className={labelClasses}>Description</label>
            <textarea
              className={inputClasses}
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="How it is set up and how it performs on the air"
            />
          </div>
          <div>
            <label className={labelClasses}>Photo URL (optional)</label>
            <input
              className={inputClasses}
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="https://..."
            />
          </div>
          <Feedback error={error} saved={saved} />
          <button
            onClick={save}
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Add to My Shack
          </button>
        </div>
      </section>

      <section>
        <h3 className="mb-4 font-semibold text-slate-100">
          In the shack <span className="text-sm font-normal text-slate-500">({items.length})</span>
        </h3>
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 rounded-lg border border-slate-800 bg-slate-900 px-4 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="h-10 w-14 shrink-0 rounded object-cover"
                  />
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-100">{item.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {item.equipment_type}
                    {item.specs ? ` · ${item.specs}` : ''}
                  </p>
                </div>
              </div>
              <button
                onClick={() => remove(item.id)}
                disabled={deletingId === item.id}
                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10 disabled:opacity-50"
              >
                {deletingId === item.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                Delete
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
