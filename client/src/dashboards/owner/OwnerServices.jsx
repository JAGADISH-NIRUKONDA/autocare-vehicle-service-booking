import { useState } from 'react';
import {
  Plus,
  Search,
  Wrench,
  Clock,
  Pencil,
  Power,
  Archive,
  X,
  AlertTriangle,
} from 'lucide-react';

const CATEGORIES = ['All', 'Car Wash', 'Maintenance', 'Detailing', 'AC & Electrical'];

const INITIAL_SERVICES = [
  {
    id: 'srv-1',
    name: 'Full Foam Wash & Vacuum',
    description: 'Exterior snow foam wash, underbody rinse, and interior vacuuming.',
    category: 'Car Wash',
    price: 599,
    duration: '45 mins',
    active: true,
    archived: false,
  },
  {
    id: 'srv-2',
    name: 'Periodic Oil & Filter Change',
    description: 'Synthetic engine oil replacement, oil filter, and 20-point inspection.',
    category: 'Maintenance',
    price: 2499,
    duration: '90 mins',
    active: true,
    archived: false,
  },
  {
    id: 'srv-3',
    name: 'Ceramic Paint Protection',
    description: 'Multi-stage machine polish with hydrophobic ceramic coating.',
    category: 'Detailing',
    price: 6999,
    duration: '4 hrs',
    active: false,
    archived: false,
  },
  {
    id: 'srv-4',
    name: 'AC Gas Refill & Cabin Filter',
    description: 'AC cooling check, refrigerant top-up, and cabin filter sanitization.',
    category: 'AC & Electrical',
    price: 1499,
    duration: '60 mins',
    active: true,
    archived: false,
  },
];

const EMPTY_FORM = {
  name: '',
  description: '',
  category: 'Car Wash',
  price: '',
  duration: '',
};

export default function OwnerServices() {
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [archiveTarget, setArchiveTarget] = useState(null);

  const visibleServices = services.filter((s) => {
    if (s.archived) return false;
    const matchesCategory =
      categoryFilter === 'All' || s.category === categoryFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (service) => {
    setEditingId(service.id);
    setForm({
      name: service.name,
      description: service.description,
      category: service.category,
      price: String(service.price),
      duration: service.duration,
    });
    setModalOpen(true);
  };

  const handleSaveService = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price || !form.duration.trim()) return;

    if (editingId) {
      setServices((prev) =>
        prev.map((s) =>
          s.id === editingId
            ? {
                ...s,
                name: form.name.trim(),
                description: form.description.trim(),
                category: form.category,
                price: Number(form.price),
                duration: form.duration.trim(),
              }
            : s
        )
      );
    } else {
      setServices((prev) => [
        {
          id: `srv-${Date.now()}`,
          name: form.name.trim(),
          description: form.description.trim(),
          category: form.category,
          price: Number(form.price),
          duration: form.duration.trim(),
          active: true,
          archived: false,
        },
        ...prev,
      ]);
    }
    setModalOpen(false);
  };

  const toggleActive = (id) => {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s))
    );
  };

  const confirmArchive = () => {
    if (!archiveTarget) return;
    setServices((prev) =>
      prev.map((s) =>
        s.id === archiveTarget.id ? { ...s, archived: true } : s
      )
    );
    setArchiveTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Header & Add Button */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#10233F]">
              Service Catalog
            </h2>
            <p className="text-xs text-[#10233F]/65">
              Manage services, pricing, durations, and availability.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1769D2] text-white text-sm font-medium hover:bg-[#1769D2]/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Service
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
            placeholder="Search services..."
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

      {/* Service Cards Grid / Empty State */}
      {visibleServices.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-10 text-center">
          <Wrench className="w-8 h-8 mx-auto text-[#1769D2]/50 mb-2" />
          <p className="text-sm font-medium text-[#10233F]">
            No matching services found
          </p>
          <p className="text-xs text-[#10233F]/60 mt-1">
            Try adjusting your search or add a new service.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleServices.map((service) => (
            <div
              key={service.id}
              className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-[#1769D2]/35 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F0F6FF] text-[#1769D2]">
                    {service.category}
                  </span>
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                      service.active
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {service.active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-[#10233F]">
                  {service.name}
                </h3>
                <p className="text-xs text-[#10233F]/70 line-clamp-2">
                  {service.description}
                </p>

                <div className="pt-1 flex items-center justify-between text-sm">
                  <span className="font-bold text-[#10233F]">
                    ₹{service.price.toLocaleString('en-IN')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-[#10233F]/70">
                    <Clock className="w-3.5 h-3.5 text-[#1769D2]" />
                    {service.duration}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#1769D2]/10 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(service)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#10233F] hover:bg-[#F0F6FF] transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#1769D2]" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => toggleActive(service.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#10233F] hover:bg-[#F0F6FF] transition-colors"
                >
                  <Power className="w-3.5 h-3.5 text-[#1769D2]" />
                  {service.active ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={() => setArchiveTarget(service)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Archive className="w-3.5 h-3.5" />
                  Archive
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Service Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#10233F]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#1769D2]/15 w-full max-w-lg p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[#10233F]">
                {editingId ? 'Edit Service' : 'Add New Service'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#10233F]/60 hover:bg-[#F0F6FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#10233F] mb-1">
                  Service Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Exterior Foam Wash"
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
                  placeholder="Brief description of what is included..."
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
                    required
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    placeholder="599"
                    className="w-full rounded-xl border border-[#1769D2]/20 px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#10233F] mb-1">
                    Est. Duration *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.duration}
                    onChange={(e) =>
                      setForm({ ...form, duration: e.target.value })
                    }
                    placeholder="45 mins"
                    className="w-full rounded-xl border border-[#1769D2]/20 px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
                  />
                </div>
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
                  {editingId ? 'Save Changes' : 'Add Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Archive Confirmation Dialog */}
      {archiveTarget && (
        <div className="fixed inset-0 z-50 bg-[#10233F]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#1769D2]/15 w-full max-w-sm p-6 shadow-lg space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="text-base font-semibold text-[#10233F]">
                Archive Service?
              </h3>
            </div>
            <p className="text-sm text-[#10233F]/75">
              Are you sure you want to archive{' '}
              <span className="font-semibold text-[#10233F]">
                {archiveTarget.name}
              </span>
              ? It will be removed from your active catalog.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setArchiveTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#10233F]/20 text-sm font-medium text-[#10233F] hover:bg-[#F0F6FF]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmArchive}
                className="px-4 py-2 rounded-xl bg-red-600 text-sm font-medium text-white hover:bg-red-700"
              >
                Archive
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
