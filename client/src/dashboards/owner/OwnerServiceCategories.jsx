import { useState } from 'react';
import {
  Layers,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Droplets,
  Wrench,
  Sparkles,
  Fuel,
  Settings,
} from 'lucide-react';

const ICON_MAP = {
  washing: Droplets,
  repair: Wrench,
  detailing: Sparkles,
  oil: Fuel,
  general: Settings,
};

const INITIAL_CATEGORIES = [
  {
    id: 'cat-1',
    name: 'Washing',
    description: 'Exterior foam wash, underbody rinse, and interior vacuuming.',
    iconKey: 'washing',
    serviceCount: 4,
  },
  {
    id: 'cat-2',
    name: 'Repair',
    description: 'Mechanical, brake, suspension, and electrical repairs.',
    iconKey: 'repair',
    serviceCount: 6,
  },
  {
    id: 'cat-3',
    name: 'Detailing',
    description: 'Ceramic coating, paint correction, and deep interior spa.',
    iconKey: 'detailing',
    serviceCount: 3,
  },
  {
    id: 'cat-4',
    name: 'Oil Change',
    description: 'Synthetic oil replacement and filter servicing.',
    iconKey: 'oil',
    serviceCount: 2,
  },
  {
    id: 'cat-5',
    name: 'General Service',
    description: 'Routine periodic maintenance and multi-point inspections.',
    iconKey: 'general',
    serviceCount: 5,
  },
];

const EMPTY_FORM = {
  name: '',
  description: '',
  iconKey: 'general',
};

export default function OwnerServiceCategories() {
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const visible = categories.filter((c) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
    );
  });

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      description: cat.description,
      iconKey: cat.iconKey,
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    if (editingId) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === editingId
            ? {
                ...c,
                name: form.name.trim(),
                description: form.description.trim(),
                iconKey: form.iconKey,
              }
            : c
        )
      );
    } else {
      setCategories((prev) => [
        {
          id: `cat-${Date.now()}`,
          name: form.name.trim(),
          description: form.description.trim(),
          iconKey: form.iconKey,
          serviceCount: 0,
        },
        ...prev,
      ]);
    }
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#10233F]">
              Service Categories
            </h2>
            <p className="text-xs text-[#10233F]/65">
              Organize your service catalog into clear categories.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1769D2] text-white text-sm font-medium hover:bg-[#1769D2]/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#1769D2]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search categories..."
          className="w-full rounded-xl border border-[#1769D2]/20 bg-white pl-10 pr-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2] focus:ring-2 focus:ring-[#1769D2]/15"
        />
      </div>

      {/* Category Cards */}
      {visible.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-10 text-center text-sm text-[#10233F]/60">
          No categories found.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map((cat) => {
            const Icon = ICON_MAP[cat.iconKey] || Settings;
            return (
              <div
                key={cat.id}
                className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-[#1769D2]/35 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#F0F6FF] text-[#1769D2] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-medium text-[#10233F]/60">
                      {cat.serviceCount} services
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#10233F]">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#10233F]/70">{cat.description}</p>
                </div>

                <div className="pt-3 border-t border-[#1769D2]/10 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#10233F] hover:bg-[#F0F6FF]"
                  >
                    <Pencil className="w-3.5 h-3.5 text-[#1769D2]" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Category Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#10233F]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#1769D2]/15 w-full max-w-md p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[#10233F]">
                {editingId ? 'Edit Category' : 'Add Category'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#10233F]/60 hover:bg-[#F0F6FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#10233F] mb-1">
                  Category Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Washing"
                  className="w-full rounded-xl border border-[#1769D2]/20 px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#10233F] mb-1">
                  Icon
                </label>
                <select
                  value={form.iconKey}
                  onChange={(e) =>
                    setForm({ ...form, iconKey: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#1769D2]/20 px-3 py-2 text-sm text-[#10233F] bg-white focus:outline-none focus:border-[#1769D2]"
                >
                  <option value="washing">Washing</option>
                  <option value="repair">Repair</option>
                  <option value="detailing">Detailing</option>
                  <option value="oil">Oil Change</option>
                  <option value="general">General Service</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#10233F] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Brief category description..."
                  className="w-full rounded-xl border border-[#1769D2]/20 px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#10233F]/20 text-sm font-medium text-[#10233F] hover:bg-[#F0F6FF]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#1769D2] text-sm font-medium text-white hover:bg-[#1769D2]/90"
                >
                  {editingId ? 'Save Changes' : 'Add Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
