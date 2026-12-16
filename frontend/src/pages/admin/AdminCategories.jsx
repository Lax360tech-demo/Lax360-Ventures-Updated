import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { cmsStore, useCmsVersion } from '../../services/cmsStore';

export default function AdminCategories() {
  const { notify, adminEmail } = useOutletContext();
  const cmsVersion = useCmsVersion();
  const [categories, setCategories] = useState(() => cmsStore.getCategories());
  const [newName, setNewName] = useState('');
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    setCategories(cmsStore.getCategories());
  }, [cmsVersion]);

  const reload = () => setCategories(cmsStore.getCategories());

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await cmsStore.addCategory(newName, adminEmail);
      setNewName('');
      notify('Category added');
      reload();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleSaveEdit = async () => {
    try {
      await cmsStore.updateCategory(editing.oldName, editing.newName, adminEmail);
      setEditing(null);
      notify('Category updated');
      reload();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (name) => {
    try {
      await cmsStore.deleteCategory(name, adminEmail);
      notify(`Deleted category "${name}"`);
      reload();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const products = cmsStore.getProducts();

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-editorial text-3xl text-[#141413]">Category Management</h1>
        <p className="mt-1 text-xs text-[#57544F]">
          Add, rename, or delete industry categories for the software catalogue.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="flex gap-3 rounded-2xl border border-[#E5E2DA] bg-white p-4 text-xs"
      >
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New category name..."
          className="flex-1 rounded-xl border border-[#D6D2C9] px-4 py-2"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#1B4332] px-5 py-2 font-medium text-white"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </form>

      <div className="rounded-2xl border border-[#E5E2DA] bg-white overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E2DA] bg-[#FAF9F6] font-mono text-[10px] uppercase text-[#8A867E]">
            <tr>
              <th className="px-4 py-3">Category Name</th>
              <th className="px-4 py-3">Products</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EDE6]">
            {categories.map((c) => {
              const count = products.filter((p) => p.category === c).length;
              return (
                <tr key={c}>
                  <td className="px-4 py-3 font-medium">
                    {editing?.oldName === c ? (
                      <input
                        value={editing.newName}
                        onChange={(e) => setEditing({ ...editing, newName: e.target.value })}
                        className="rounded border border-[#D6D2C9] px-2.5 py-1"
                      />
                    ) : (
                      c
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-[#57544F]">{count}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {editing?.oldName === c ? (
                      <>
                        <button
                          type="button"
                          onClick={handleSaveEdit}
                          className="rounded-lg bg-[#1B4332] px-3 py-1 text-white"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing(null)}
                          className="rounded-lg border border-[#E5E2DA] px-3 py-1"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setEditing({ oldName: c, newName: c })}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] px-2.5 py-1 text-[11px]"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(c)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-[11px] text-red-700"
                        >
                          <Trash2 className="h-3 w-3" /> Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
