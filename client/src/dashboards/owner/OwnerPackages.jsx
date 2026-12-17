import { useState } from 'react';
import {
  Plus,
  Search,
  Package,
  Clock,
  Check,
  Pencil,
  Power,
  Trash2,
  X,
  AlertTriangle,
} from 'lucide-react';

const CATEGORIES = ['All', 'Wash & Care', 'Maintenance', 'Detailing'];

const INITIAL_PACKAGES = [
  {
    id: 'pkg-1',
    name: 'Express Shine Combo',
    category: 'Wash & Care',
    price: 999,
    duration: '60 mins',
    description: 'Quick exterior foam wash paired with interior vacuuming and dashboard polish.',
    inclusions: ['Exterior Snow Foam Wash', 'Interior Vacuuming', 'Tire & Dashboard Polish'],
    addons: ['Underbody Wash (+₹250)', 'Air Freshener (+₹100)'],
    active: true,
  },
  {
    id: 'pkg-2',
    name: 'Annual Maintenance Pro',
    category: 'Maintenance',
    price: 4499,
    duration: '3 hrs',
    description: 'Comprehensive periodic service for hatchbacks and sedans.',
    inclusions: ['Synthetic Oil Change', 'Oil & Air Filter Replacement', 'Brake & Fluid Check'],
    addons: ['Wheel Alignment (+₹600)', 'AC Sanitization (+₹450)'],
    active: true,
  },
  {
    id: 'pkg-3',
    name: 'Showroom Ceramic Spa',
    category: 'Detailing',
    price: 8999,
    duration: '5 hrs',
    description: 'Deep paint correction, ceramic sealant, and leather conditioning.',
    inclusions: ['2-Stage Paint Polish', 'Ceramic Top Coat', 'Interior Steam & Leather Care'],
    addons: ['Headlight Restoration (+₹800)'],
    active: false,
  },
];

const EMPTY_FORM = {
  name: '',
  category: 'Wash & Care',
  price: '',
  duration: '',
  description: '',
  inclusions: '',
  addons: '',
};

export default function OwnerPackages() {
  const [packages, setPackages] = useState(INITIAL_PACKAGES);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const visiblePackages = packages.filter((pkg) => {
    const matchesCategory =
      categoryFilter === 'All' || pkg.category === categoryFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      pkg.name.toLowerCase().includes(q) ||
      pkg.description.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (pkg) => {
    setEditingId(pkg.id);
    setForm({
      name: pkg.name,
      category: pkg.category,
      price: String(pkg.price),
      duration: pkg.duration,
      description: pkg.description,
      inclusions: pkg.inclusions.join(', '),
      addons: pkg.addons.join(', '),
    });
    setFormError('');
    setModalOpen(true);
  };

  const parseList = (str) =>
    str
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price || !form.duration.trim()) {
      setFormError('Package name, price, and estimated duration are required.');
      return;
    }
    const inclusions = parseList(form.inclusions);
    if (inclusions.length === 0) {
      setFormError('Please add at least one package inclusion.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      duration: form.duration.trim(),
      description: form.description.trim(),
      inclusions,
      addons: parseList(form.addons),
    };

    if (editingId) {
      setPackages((prev) =>
        prev.map((p) => (p.id === editingId ? { ...p, ...payload } : p))
      );
    } else {
      setPackages((prev) => [
        { id: `pkg-${Date.now()}`, ...payload, active: true },
        ...prev,
      ]);
    }
    setModalOpen(false);
  };

  const toggleActive = (id) => {
    setPackages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p))
    );
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setPackages((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#10233F]">
              Packages &amp; Pricing
            </h2>
            <p className="text-xs text-[#10233F]/65">
              Bundle services with transparent pricing and optional add-ons.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1769D2] text-white text-sm font-medium hover:bg-[#1769D2]/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Package
        </button>
      </div>

      {/* Search & Category Filters */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#1769D2]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search packages..."
            className="w-full rounded-xl border border-[#1769D2]/20 bg-white pl-10 pr-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2] focus:ring-2 focus:ring-[#1769D2]/15"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                categoryFilter === cat
                  ? 'bg-[#1769D2] text-white'
                  : 'bg-white text-[#10233F]/80 border border-[#1769D2]/15 hover:bg-[#F0F6FF]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Package Cards / Empty State */}
      {visiblePackages.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-10 text-center">
          <Package className="w-8 h-8 mx-auto text-[#1769D2]/50 mb-2" />
          <p className="text-sm font-medium text-[#10233F]">
            No packages found
          </p>
          <p className="text-xs text-[#10233F]/60 mt-1">
            Adjust your filters or create a new service package.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visiblePackages.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-[#1769D2]/35 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F0F6FF] text-[#1769D2]">
                    {pkg.category}
                  </span>
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                      pkg.active
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {pkg.active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-[#10233F]">
                    {pkg.name}
                  </h3>
                  <p className="text-xs text-[#10233F]/70 mt-1">
                    {pkg.description}
                  </p>
                </div>

                <div className="flex items-center justify-between text-sm pt-1">
                  <span className="text-lg font-bold text-[#10233F]">
                    ₹{pkg.price.toLocaleString('en-IN')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-[#10233F]/70">
                    <Clock className="w-3.5 h-3.5 text-[#1769D2]" />
                    {pkg.duration}
                  </span>
                </div>

                <div className="space-y-1.5 pt-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1769D2]">
                    Inclusions
                  </p>
                  <ul className="space-y-1">
                    {pkg.inclusions.map((inc, idx) => (
                      <li
                        key={idx}
                        className="flex items-center gap-2 text-xs text-[#10233F]/80"
                      >
                        <Check className="w-3.5 h-3.5 text-[#1769D2] shrink-0" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {pkg.addons.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#10233F]/60">
                      Add-on Services
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {pkg.addons.map((addon, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-[#F0F6FF] text-[11px] text-[#10233F]/80"
                        >
                          {addon}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#1769D2]/10 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(pkg)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#10233F] hover:bg-[#F0F6FF] transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#1769D2]" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => toggleActive(pkg.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#10233F] hover:bg-[#F0F6FF] transition-colors"
                >
                  <Power className="w-3.5 h-3.5 text-[#1769D2]" />
                  {pkg.active ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(pkg)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Package Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#10233F]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#1769D2]/15 w-full max-w-lg p-6 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[#10233F]">
                {editingId ? 'Edit Package' : 'Add New Package'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#10233F]/60 hover:bg-[#F0F6FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <p className="mb-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                {formError}
              </p>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#10233F] mb-1">
                  Package Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Express Shine Combo"
                  className="w-full rounded-xl border border-[#1769D2]/20 px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
                />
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
                  placeholder="Describe this package..."
                  className="w-full rounded-xl border border-[#1769D2]/20 px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#10233F] mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#1769D2]/20 px-3 py-2 text-sm text-[#10233F] bg-white focus:outline-none focus:border-[#1769D2]"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#10233F] mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    placeholder="999"
                    className="w-full rounded-xl border border-[#1769D2]/20 px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#10233F] mb-1">
                    Est. Duration *
                  </label>
                  <input
                    type="text"
                    value={form.duration}
                    onChange={(e) =>
                      setForm({ ...form, duration: e.target.value })
                    }
                    placeholder="60 mins"
                    className="w-full rounded-xl border border-[#1769D2]/20 px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#10233F] mb-1">
                  Inclusions * (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.inclusions}
                  onChange={(e) =>
                    setForm({ ...form, inclusions: e.target.value })
                  }
                  placeholder="Foam Wash, Interior Vacuum, Tire Polish"
                  className="w-full rounded-xl border border-[#1769D2]/20 px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#10233F] mb-1">
                  Add-on Services (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.addons}
                  onChange={(e) => setForm({ ...form, addons: e.target.value })}
                  placeholder="Underbody Wash (+₹250), Air Freshener (+₹100)"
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
                  {editingId ? 'Save Changes' : 'Add Package'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-[#10233F]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#1769D2]/15 w-full max-w-sm p-6 shadow-lg space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="text-base font-semibold text-[#10233F]">
                Delete Package?
              </h3>
            </div>
            <p className="text-sm text-[#10233F]/75">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-[#10233F]">
                {deleteTarget.name}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#10233F]/20 text-sm font-medium text-[#10233F] hover:bg-[#F0F6FF]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
