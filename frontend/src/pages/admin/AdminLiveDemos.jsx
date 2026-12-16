import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Plus, Pencil, Trash2, ArrowUpRight, X, RefreshCw, Image as ImageIcon, Loader2 } from 'lucide-react';
import { cmsStore, useCmsVersion } from '../../services/cmsStore';

const EMPTY = {
  name: '',
  category: '',
  shortDescription: '',
  demoUrl: '/live-demo/',
  imageUrl: '',
  accentColor: '#1B4332',
  previewType: 'corporate',
  highlightsText: '',
};

export default function AdminLiveDemos() {
  const { notify, adminEmail } = useOutletContext();
  const cmsVersion = useCmsVersion();
  const [demos, setDemos] = useState(() => cmsStore.getFeaturedDemos());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    setDemos(cmsStore.getFeaturedDemos());
  }, [cmsVersion]);

  const reload = () => setDemos(cmsStore.getFeaturedDemos());

  const handleRefreshFromServer = async () => {
    setRefreshing(true);
    const ok = await cmsStore.hydrateFromServer({ force: true });
    setRefreshing(false);
    if (ok) {
      reload();
      notify('Synced latest Live Web showcases from database');
    } else {
      notify(cmsStore.getLastSyncError() || 'Failed to sync from server', 'error');
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY);
    setModalOpen(true);
  };

  const openEdit = (d) => {
    setEditingId(d.id);
    setForm({
      name: d.name,
      category: d.category,
      shortDescription: d.shortDescription,
      demoUrl: d.demoUrl,
      imageUrl: d.imageUrl || '',
      accentColor: d.accentColor || '#1B4332',
      previewType: d.previewType || 'corporate',
      highlightsText: (d.highlights || []).join(', '),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      shortDescription: form.shortDescription.trim(),
      demoUrl: form.demoUrl.trim(),
      imageUrl: form.imageUrl.trim(),
      accentColor: form.accentColor,
      previewType: form.previewType,
      highlights: form.highlightsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    setSaving(true);
    try {
      if (editingId) {
        await cmsStore.updateFeaturedDemo(editingId, payload, adminEmail);
        notify('Live Web Showcase saved to database');
      } else {
        await cmsStore.addFeaturedDemo(payload, adminEmail);
        notify('Live Web Showcase added to database');
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      notify(err.message || 'Failed to save showcase to database', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (d) => {
    if (!window.confirm(`Delete "${d.name}" from Live Web Showcase?`)) return;
    setDeletingId(d.id);
    try {
      await cmsStore.deleteFeaturedDemo(d.id, adminEmail);
      notify(`Deleted "${d.name}" from database`);
      reload();
    } catch (err) {
      notify(err.message || 'Failed to delete showcase', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl text-[#141413]">Live Web Showcases</h1>
          <p className="mt-1 text-xs text-[#57544F]">
            Add, edit, update images/demo URLs, or delete the featured Live Web Showcases on the Home page.
            All changes persist directly to the production database.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefreshFromServer}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DA] bg-white px-4 py-2.5 text-xs font-medium text-[#141413] hover:border-[#141413] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Syncing...' : 'Sync DB'}</span>
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#122E22]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Live Showcase</span>
          </button>
        </div>
      </div>

      {demos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D6D2C9] bg-white p-10 text-center">
          <p className="font-editorial text-xl text-[#141413]">No Live Web Showcases yet</p>
          <p className="mt-1 text-xs text-[#57544F]">
            Click &ldquo;Add Live Showcase&rdquo; to publish your first live demo option.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {demos.map((d) => (
            <div
              key={d.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E5E2DA] bg-white p-5"
            >
              <div>
                {d.imageUrl && (
                  <div className="mb-3 overflow-hidden rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] aspect-[16/9]">
                    <img
                      src={d.imageUrl}
                      alt={d.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#1B4332]">
                  {d.category}
                </span>
                <h3 className="mt-1.5 font-editorial text-xl text-[#141413]">{d.name}</h3>
                <p className="mt-2 text-xs text-[#57544F] leading-relaxed">{d.shortDescription}</p>
                <div className="mt-3 rounded-lg bg-[#FAF9F6] border border-[#E5E2DA] px-3 py-1.5 font-mono text-[10.5px] text-[#141413] truncate">
                  {d.demoUrl}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#F0EDE6] pt-4 text-xs">
                <a
                  href={d.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#1B4332] hover:underline"
                >
                  Test Link <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <div className="space-x-2">
                  <button
                    type="button"
                    onClick={() => openEdit(d)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] px-2.5 py-1 text-[11px] hover:border-[#141413]"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === d.id}
                    onClick={() => handleDelete(d)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-[11px] text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    {deletingId === d.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Trash2 className="h-3 w-3" />
                    )}{' '}
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          onClick={() => !saving && setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F0EDE6] pb-3">
              <h2 className="font-editorial text-2xl">
                {editingId ? 'Edit Live Web Showcase' : 'Add Live Web Showcase'}
              </h2>
              <button type="button" onClick={() => !saving && setModalOpen(false)}>
                <X className="h-4 w-4 text-[#57544F]" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-medium mb-1">Showcase Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-[#D6D2C9] px-3.5 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Category *</label>
                  <input
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-[#D6D2C9] px-3.5 py-2"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Preview Style</label>
                  <select
                    value={form.previewType}
                    onChange={(e) => setForm({ ...form, previewType: e.target.value })}
                    className="w-full rounded-xl border border-[#D6D2C9] px-3.5 py-2"
                  >
                    <option value="corporate">Corporate</option>
                    <option value="industrial">Industrial</option>
                    <option value="portal">Service Portal</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">
                  Demo URL * (`/live-demo/...` or `https://...`)
                </label>
                <input
                  required
                  value={form.demoUrl}
                  onChange={(e) => setForm({ ...form, demoUrl: e.target.value })}
                  className="w-full rounded-xl border border-[#D6D2C9] px-3.5 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium mb-1 flex items-center gap-1.5">
                  <ImageIcon className="h-3.5 w-3.5 text-[#1B4332]" />
                  <span>Preview Image URL (optional `https://...`)</span>
                </label>
                <input
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-xl border border-[#D6D2C9] px-3.5 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Short Description *</label>
                <textarea
                  required
                  rows={3}
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className="w-full rounded-xl border border-[#D6D2C9] px-3.5 py-2"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Highlights (comma-separated)</label>
                <input
                  value={form.highlightsText}
                  onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                  placeholder="Fast delivery, Custom UX, Responsive"
                  className="w-full rounded-xl border border-[#D6D2C9] px-3.5 py-2"
                />
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-[#F0EDE6]">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-[#E5E2DA] px-5 py-2 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-2 font-medium text-white disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{saving ? 'Saving...' : 'Save Showcase'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
