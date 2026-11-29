import { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, Loader2, Plus, Trash2, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { adminRpc } from '@/lib/adminApi';
import { AdminEquipmentTab } from '@/components/AdminEquipmentTab';
import type { Activity, BlogPost, Product, ShackEquipment } from '@/lib/types';

type Tab = 'gear' | 'blog' | 'activities' | 'equipment';

const inputClasses =
  'w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none';
const labelClasses = 'mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400';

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

function DeleteButton({
  password,
  table,
  id,
  onDeleted,
}: {
  password: string;
  table: 'products' | 'blog_posts' | 'activities';
  id: string;
  onDeleted: () => void;
}) {
  const [deleting, setDeleting] = useState(false);

  return (
    <button
      onClick={async () => {
        if (!window.confirm('Delete this item permanently?')) return;
        setDeleting(true);
        try {
          await adminRpc('admin_delete_row', { password, p_table: table, p_id: id });
          onDeleted();
        } catch (err) {
          window.alert(err instanceof Error ? err.message : 'Delete failed. Please try again.');
        } finally {
          setDeleting(false);
        }
      }}
      disabled={deleting}
      className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10 disabled:opacity-50"
    >
      {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
      Delete
    </button>
  );
}

function GearTab({
  password,
  items,
  reload,
}: {
  password: string;
  items: Product[];
  reload: () => void;
}) {
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    affiliate_url: '',
    image_url: '',
    featured: false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save() {
    if (!form.name.trim()) {
      setError('Product name is required.');
      return;
    }
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await adminRpc('admin_create_product', {
        password,
        p_name: form.name,
        p_description: form.description.trim() || null,
        p_category: form.category,
        p_price: form.price.trim() || null,
        p_affiliate_url: form.affiliate_url.trim() || null,
        p_image_url: form.image_url.trim() || null,
        p_featured: form.featured,
        p_sort_order: null,
      });
      setForm({
        name: '',
        description: '',
        category: '',
        price: '',
        affiliate_url: '',
        image_url: '',
        featured: false,
      });
      setSaved(true);
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
      <section>
        <h3 className="mb-4 font-semibold text-slate-100">Add gear</h3>
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div>
            <label className={labelClasses}>Product name *</label>
            <input
              className={inputClasses}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Icom IC-7300"
            />
          </div>
          <div>
            <label className={labelClasses}>Description</label>
            <textarea
              className={inputClasses}
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short, honest description of the product"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClasses}>Category</label>
              <input
                className={inputClasses}
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="HF Radios"
              />
            </div>
            <div>
              <label className={labelClasses}>Price</label>
              <input
                className={inputClasses}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="$1,299.00"
              />
            </div>
          </div>
          <div>
            <label className={labelClasses}>Affiliate link</label>
            <input
              className={inputClasses}
              value={form.affiliate_url}
              onChange={(e) => setForm({ ...form, affiliate_url: e.target.value })}
              placeholder="https://..."
            />
          </div>
          <div>
            <label className={labelClasses}>Product image URL (optional)</label>
            <input
              className={inputClasses}
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="https://..."
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="h-4 w-4 accent-amber-500"
            />
            Show as featured on the home page
          </label>
          <Feedback error={error} saved={saved} />
          <button
            onClick={save}
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Add product
          </button>
        </div>
      </section>

      <section>
        <h3 className="mb-4 font-semibold text-slate-100">
          Current gear <span className="text-sm font-normal text-slate-500">({items.length})</span>
        </h3>
        <div className="space-y-3">
          {items.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-4 rounded-lg border border-slate-800 bg-slate-900 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-100">{p.name}</p>
                <p className="text-xs text-slate-500">
                  {p.category}
                  {p.price ? ` · ${p.price}` : ''}
                  {p.featured ? ' · featured' : ''}
                  {p.affiliate_url && p.affiliate_url !== '#' ? ' · linked' : ' · no link yet'}
                </p>
              </div>
              <DeleteButton password={password} table="products" id={p.id} onDeleted={reload} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function BlogTab({
  password,
  items,
  reload,
}: {
  password: string;
  items: BlogPost[];
  reload: () => void;
}) {
  const [form, setForm] = useState({
    title: '',
    category: '',
    excerpt: '',
    body: '',
    cover_image_url: '',
    is_draft: false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save() {
    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }
    if (!form.body.trim()) {
      setError('The article body cannot be empty.');
      return;
    }
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await adminRpc('admin_create_blog_post', {
        password,
        p_title: form.title,
        p_category: form.category,
        p_excerpt: form.excerpt.trim() || null,
        p_body: form.body,
        p_cover_image_url: form.cover_image_url.trim() || null,
        p_is_draft: form.is_draft,
      });
      setForm({ title: '', category: '', excerpt: '', body: '', cover_image_url: '', is_draft: false });
      setSaved(true);
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
      <section>
        <h3 className="mb-4 font-semibold text-slate-100">Write a post</h3>
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div>
            <label className={labelClasses}>Title *</label>
            <input
              className={inputClasses}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="My First SOTA Activation"
            />
          </div>
          <div>
            <label className={labelClasses}>Category</label>
            <input
              className={inputClasses}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="Parks on the Air"
            />
          </div>
          <div>
            <label className={labelClasses}>Excerpt</label>
            <textarea
              className={inputClasses}
              rows={2}
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              placeholder="One-sentence summary shown in the blog list"
            />
          </div>
          <div>
            <label className={labelClasses}>Article body *</label>
            <textarea
              className={`${inputClasses} font-mono text-xs`}
              rows={10}
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              placeholder={'Write your article here. Blank lines start new paragraphs. Lines starting with "## " become section headings.'}
            />
          </div>
          <div>
            <label className={labelClasses}>Cover image URL (optional)</label>
            <input
              className={inputClasses}
              value={form.cover_image_url}
              onChange={(e) => setForm({ ...form, cover_image_url: e.target.value })}
              placeholder="https://..."
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={form.is_draft}
              onChange={(e) => setForm({ ...form, is_draft: e.target.checked })}
              className="h-4 w-4 accent-amber-500"
            />
            Save as draft (hide from the site)
          </label>
          <Feedback error={error} saved={saved} />
          <button
            onClick={save}
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Publish post
          </button>
        </div>
      </section>

      <section>
        <h3 className="mb-4 font-semibold text-slate-100">
          Published posts <span className="text-sm font-normal text-slate-500">({items.length})</span>
        </h3>
        <div className="space-y-3">
          {items.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-4 rounded-lg border border-slate-800 bg-slate-900 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-100">{p.title}</p>
                <p className="text-xs text-slate-500">
                  {p.category}
                  {p.is_draft ? ' · draft' : ''} · {new Date(p.published_at).toLocaleDateString()}
                </p>
              </div>
              <DeleteButton password={password} table="blog_posts" id={p.id} onDeleted={reload} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function ActivitiesTab({
  password,
  items,
  reload,
}: {
  password: string;
  items: Activity[];
  reload: () => void;
}) {
  const [form, setForm] = useState({
    title: '',
    activity_type: 'POTA',
    location: '',
    park_reference: '',
    activity_date: new Date().toISOString().slice(0, 10),
    description: '',
    contacts_made: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save() {
    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }
    const contacts = form.contacts_made.trim() === '' ? null : parseInt(form.contacts_made, 10);
    if (contacts !== null && Number.isNaN(contacts)) {
      setError('Contacts made must be a number.');
      return;
    }
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await adminRpc('admin_create_activity', {
        password,
        p_title: form.title,
        p_activity_type: form.activity_type,
        p_location: form.location.trim() || null,
        p_park_reference: form.park_reference.trim() || null,
        p_activity_date: form.activity_date || null,
        p_description: form.description.trim() || null,
        p_contacts_made: contacts,
        p_image_url: null,
      });
      setForm({
        title: '',
        activity_type: 'POTA',
        location: '',
        park_reference: '',
        activity_date: new Date().toISOString().slice(0, 10),
        description: '',
        contacts_made: '',
      });
      setSaved(true);
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
      <section>
        <h3 className="mb-4 font-semibold text-slate-100">Log an activation</h3>
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div>
            <label className={labelClasses}>Title *</label>
            <input
              className={inputClasses}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Activation at Willow Creek State Park"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClasses}>Type</label>
              <select
                className={inputClasses}
                value={form.activity_type}
                onChange={(e) => setForm({ ...form, activity_type: e.target.value })}
              >
                <option value="POTA">POTA</option>
                <option value="SOTA">SOTA</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className={labelClasses}>Date</label>
              <input
                type="date"
                className={inputClasses}
                value={form.activity_date}
                onChange={(e) => setForm({ ...form, activity_date: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className={labelClasses}>Location</label>
            <input
              className={inputClasses}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Willow Creek State Park, TX"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClasses}>Park reference</label>
              <input
                className={inputClasses}
                value={form.park_reference}
                onChange={(e) => setForm({ ...form, park_reference: e.target.value })}
                placeholder="K-1234"
              />
            </div>
            <div>
              <label className={labelClasses}>Contacts made</label>
              <input
                type="number"
                className={inputClasses}
                value={form.contacts_made}
                onChange={(e) => setForm({ ...form, contacts_made: e.target.value })}
                placeholder="42"
              />
            </div>
          </div>
          <div>
            <label className={labelClasses}>Story / notes</label>
            <textarea
              className={inputClasses}
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="How did the activation go? Band conditions, antenna setup, memorable contacts…"
            />
          </div>
          <Feedback error={error} saved={saved} />
          <button
            onClick={save}
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Log activation
          </button>
        </div>
      </section>

      <section>
        <h3 className="mb-4 font-semibold text-slate-100">
          Logged activations{' '}
          <span className="text-sm font-normal text-slate-500">({items.length})</span>
        </h3>
        <div className="space-y-3">
          {items.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between gap-4 rounded-lg border border-slate-800 bg-slate-900 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-100">{a.title}</p>
                <p className="text-xs text-slate-500">
                  {a.activity_type}
                  {a.park_reference ? ` · ${a.park_reference}` : ''}
                  {a.contacts_made != null ? ` · ${a.contacts_made} contacts` : ''}
                  {a.activity_date
                    ? ` · ${new Date(`${a.activity_date}T00:00:00`).toLocaleDateString()}`
                    : ''}
                </p>
              </div>
              <DeleteButton password={password} table="activities" id={a.id} onDeleted={reload} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function ChangePasswordPanel({ onCredential }: { onCredential: (token: string) => void }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save() {
    setError(null);
    setSaved(false);
    if (!current || !next) {
      setError('Enter your current password and a new one.');
      return;
    }
    if (next.length < 12) {
      setError('The new password must be at least 12 characters long.');
      return;
    }
    if (next !== confirm) {
      setError('The two new passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      await adminRpc('admin_set_password', { p_current: current, p_new: next });
      // Changing the password ends every open session, so get a fresh one for this screen.
      const token = await adminRpc<string>('admin_login', { p_password: next });
      onCredential(token);
      setCurrent('');
      setNext('');
      setConfirm('');
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not change the password. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-12 max-w-md">
      <h3 className="mb-4 font-semibold text-slate-100">Change admin password</h3>
      <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-5">
        <p className="text-sm text-slate-400">
          The password this site shipped with is not private. Set your own password here — it is
          stored scrambled and cannot be recovered, so keep it somewhere safe.
        </p>
        <div>
          <label className={labelClasses}>Current password</label>
          <input
            type="password"
            className={inputClasses}
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClasses}>New password (12+ characters)</label>
          <input
            type="password"
            className={inputClasses}
            value={next}
            onChange={(e) => setNext(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClasses}>Confirm new password</label>
          <input
            type="password"
            className={inputClasses}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>
        <Feedback error={error} saved={saved} />
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
          Update password
        </button>
      </div>
    </section>
  );
}

export function AdminPage() {
  // Holds the short-lived admin session token returned by admin_login (never the password).
  const [password, setPassword] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const [tab, setTab] = useState<Tab>('gear');
  const [products, setProducts] = useState<Product[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [equipment, setEquipment] = useState<ShackEquipment[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  async function load() {
    if (!password) return;
    setLoading(true);
    setLoadError(null);
    const [p, b, a, e] = await Promise.all([
      supabase.from('products').select('*').order('sort_order'),
      // Drafts are hidden from public reads, so the admin list comes from a verified function.
      supabase.rpc('admin_list_blog_posts', { p_password: password }),
      supabase.from('activities').select('*').order('activity_date', { ascending: false }),
      supabase.from('shack_equipment').select('*').order('sort_order'),
    ]);
    if (p.error || b.error || a.error || e.error) {
      setLoadError('Could not load site content. Please refresh the page.');
    } else {
      setProducts(p.data ?? []);
      setPosts(b.data ?? []);
      setActivities(a.data ?? []);
      setEquipment(e.data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (password) load();
  }, [password]);

  async function signIn() {
    if (!passwordInput) {
      setLoginError('Enter the admin password.');
      return;
    }
    setChecking(true);
    setLoginError(null);
    try {
      // The password is sent once, here. Everything afterwards uses a short-lived
      // session token, so the password is not re-transmitted with every change.
      const token = await adminRpc<string>('admin_login', { p_password: passwordInput });
      setPassword(token);
      setPasswordInput('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
    } finally {
      setChecking(false);
    }
  }

  if (!password) {
    return (
      <main className="mx-auto flex max-w-md flex-col px-4 py-24">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-8">
          <div className="mb-6 flex items-center justify-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 ring-1 ring-amber-500/40">
              <KeyRound className="h-5 w-5 text-amber-400" />
            </span>
          </div>
          <h1 className="text-center text-xl font-semibold text-slate-50">Site Admin</h1>
          <p className="mt-1 text-center text-sm text-slate-400">
            Enter the admin password to manage content.
          </p>
          <div className="mt-6 space-y-3">
            <input
              type="password"
              className={inputClasses}
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') signIn();
              }}
              placeholder="Admin password"
              autoFocus
            />
            {loginError && (
              <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300 ring-1 ring-red-500/30">
                {loginError}
              </p>
            )}
            <button
              onClick={signIn}
              disabled={checking}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50"
            >
              {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              Sign in
            </button>
          </div>
        </div>
      </main>
    );
  }

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'gear', label: 'Gear', count: products.length },
    { key: 'blog', label: 'Blog', count: posts.length },
    { key: 'activities', label: 'Activities', count: activities.length },
    { key: 'equipment', label: 'My Shack', count: equipment.length },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-50">Site Admin</h1>
          <p className="mt-2 text-slate-400">
            Add affiliate gear, publish blog posts, and log activations — everything saves straight
            to your live site.
          </p>
        </div>
        <button
          onClick={() => {
            setPassword(null);
            setPasswordInput('');
          }}
          className="rounded-md bg-slate-800 px-4 py-2 text-sm font-medium text-slate-300 ring-1 ring-slate-700 transition-colors hover:bg-slate-700"
        >
          Sign out
        </button>
      </header>

      <div className="mb-8 flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={
              'rounded-md px-4 py-2 text-sm font-medium transition-colors ' +
              (tab === t.key
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-800 text-slate-300 ring-1 ring-slate-700 hover:bg-slate-700')
            }
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {loading && <p className="text-slate-400">Loading…</p>}
      {loadError && (
        <p className="mb-6 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300 ring-1 ring-red-500/30">
          {loadError}
        </p>
      )}
      {!loading && !loadError && (
        <>
          {tab === 'gear' && <GearTab password={password} items={products} reload={load} />}
          {tab === 'blog' && <BlogTab password={password} items={posts} reload={load} />}
          {tab === 'activities' && (
            <ActivitiesTab password={password} items={activities} reload={load} />
          )}
          {tab === 'equipment' && (
            <AdminEquipmentTab password={password} items={equipment} reload={load} />
          )}
          <ChangePasswordPanel onCredential={setPassword} />
        </>
      )}
    </main>
  );
}
