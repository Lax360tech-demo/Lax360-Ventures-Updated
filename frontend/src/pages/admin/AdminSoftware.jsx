import { useEffect, useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, X, Upload, Image as ImageIcon } from 'lucide-react';
import { cmsStore, useCmsVersion } from '../../services/cmsStore';

const EMPTY = {
  name: '',
  code: '',
  category: '',
  shortDescription: '',
  image: '',
  featuresText: '',
};

export default function AdminSoftware() {
  const { notify, adminEmail } = useOutletContext();
  const cmsVersion = useCmsVersion();
  const [products, setProducts] = useState(() => cmsStore.getProducts());
  const categories = useMemo(() => cmsStore.getCategories(), [cmsVersion]);

  useEffect(() => {
    setProducts(cmsStore.getProducts());
  }, [cmsVersion]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All Categories');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const reload = () => setProducts(cmsStore.getProducts());

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = catFilter === 'All Categories' || p.category === catFilter;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, search, catFilter]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY, category: categories[0] || 'Business Management' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      code: p.code,
      category: p.category,
      shortDescription: p.shortDescription,
      image: p.image || '',
      featuresText: (p.features || []).join('\n'),
    });
    setModalOpen(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Please select a valid image file (PNG, JPG, SVG, WebP)', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      notify('Image size must be under 2 MB', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, image: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      code: form.code,
      category: form.category,
      shortDescription: form.shortDescription,
      image: form.image.trim(),
      demoAvailable: false,
      demoUrl: '',
      features: form.featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      if (editingId) {
        await cmsStore.updateProduct(editingId, payload, adminEmail);
        notify('Software product updated');
      } else {
        await cmsStore.addProduct(payload, adminEmail);
        notify('Software product added');
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      notify(err.message || 'Failed to save product', 'error');
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}" (${p.code})?`)) return;
    try {
      await cmsStore.deleteProduct(p.id, adminEmail);
      notify(`Deleted "${p.name}"`);
      reload();
    } catch (err) {
      notify(err.message || 'Failed to delete product', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl text-[#141413]">Software Products</h1>
          <p className="mt-1 text-xs text-[#57544F]">
            Add, edit, upload images, or delete any of the {products.length} software products.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#122E22]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Software</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A867E]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by software name or code..."
            className="w-full rounded-xl border border-[#E5E2DA] bg-white py-2.5 pl-10 pr-4 text-xs"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-xl border border-[#E5E2DA] bg-white px-4 py-2.5 text-xs"
        >
          <option value="All Categories">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E5E2DA] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E2DA] bg-[#FAF9F6] font-mono text-[10px] uppercase tracking-[0.14em] text-[#8A867E]">
            <tr>
              <th className="px-4 py-3.5">Code</th>
              <th className="px-4 py-3.5">Name</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Live Demo</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EDE6]">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-[#FAF9F6]">
                <td className="px-4 py-3 font-mono text-[#57544F]">{p.code}</td>
                <td className="px-4 py-3 font-medium text-[#141413]">{p.name}</td>
                <td className="px-4 py-3 text-[#57544F]">{p.category}</td>
                <td className="px-4 py-3">
                  {p.demoAvailable && p.demoUrl ? (
                    <span className="rounded-full bg-[#EAF1ED] px-2.5 py-0.5 font-mono text-[10px] text-[#1B4332]">
                      Active
                    </span>
                  ) : (
                    <span className="font-mono text-[10px] text-[#8A867E]">Request Only</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] px-2.5 py-1 text-[11px] hover:border-[#141413]"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-[11px] text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F0EDE6] pb-3">
              <h2 className="font-editorial text-2xl">
                {editingId ? 'Edit Software Product' : 'Add Software Product'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-[#57544F]" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Software Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-[#D6D2C9] px-3.5 py-2"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Code *</label>
                  <input
                    required
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="Enter product code"
                    className="w-full rounded-xl border border-[#D6D2C9] px-3.5 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-[#D6D2C9] px-3.5 py-2"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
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

              <div className="space-y-2">
                <label className="block font-medium">Software Preview Image (URL or Upload)</label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="/images/software/... or https://..."
                    className="flex-1 rounded-xl border border-[#D6D2C9] px-3.5 py-2 font-mono"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-3.5 py-2 font-medium text-[#141413] hover:border-[#1B4332]">
                    <Upload className="h-3.5 w-3.5 text-[#1B4332]" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                {form.image ? (
                  <div className="relative h-32 w-full overflow-hidden rounded-xl border border-[#E5E2DA] bg-[#FAF9F6]">
                    <img
                      src={form.image}
                      alt="Software preview"
                      className="h-full w-full object-cover object-top"
                    />
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, image: '' }))}
                      className="absolute right-2 top-2 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-medium text-red-700 shadow-sm hover:bg-white"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex h-20 items-center justify-center gap-2 rounded-xl border border-dashed border-[#D6D2C9] bg-[#FAF9F6] text-[11px] text-[#8A867E]">
                    <ImageIcon className="h-4 w-4" />
                    <span>No custom image set (category preview will be used)</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-medium mb-1">Features (one per line)</label>
                <textarea
                  rows={3}
                  value={form.featuresText}
                  onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
                  className="w-full rounded-xl border border-[#D6D2C9] px-3.5 py-2"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#F0EDE6]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-[#E5E2DA] px-5 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#1B4332] px-6 py-2 font-medium text-white"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
