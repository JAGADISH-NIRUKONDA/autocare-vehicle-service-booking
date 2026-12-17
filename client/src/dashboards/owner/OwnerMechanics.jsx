import { useState } from 'react';
import {
  Users,
  Plus,
  Search,
  Pencil,
  Power,
  X,
  Clock,
  Wrench,
} from 'lucide-react';

const INITIAL_MECHANICS = [
  {
    id: 'mech-1',
    name: 'Karthik Gowda',
    photo: '',
    specialization: 'Engine & Periodic Maintenance',
    availability: 'Mon–Sat · 9:00 AM – 6:00 PM',
    active: true,
  },
  {
    id: 'mech-2',
    name: 'Suresh Babu',
    photo: '',
    specialization: 'AC & Electrical Diagnostics',
    availability: 'Mon–Sat · 10:00 AM – 7:00 PM',
    active: true,
  },
  {
    id: 'mech-3',
    name: 'Imran Khan',
    photo: '',
    specialization: 'Detailing & Ceramic Coating',
    availability: 'Tue–Sun · 9:30 AM – 6:30 PM',
    active: false,
  },
];

const EMPTY_FORM = {
  name: '',
  photo: '',
  specialization: '',
  availability: '',
};

const getInitials = (name) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

export default function OwnerMechanics() {
  const [mechanics, setMechanics] = useState(INITIAL_MECHANICS);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const visibleMechanics = mechanics.filter((m) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.specialization.toLowerCase().includes(q)
    );
  });

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (mech) => {
    setEditingId(mech.id);
    setForm({
      name: mech.name,
      photo: mech.photo,
      specialization: mech.specialization,
      availability: mech.availability,
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.specialization.trim()) return;

    const payload = {
      name: form.name.trim(),
      photo: form.photo.trim(),
      specialization: form.specialization.trim(),
      availability: form.availability.trim() || 'Mon–Sat · 9:00 AM – 6:00 PM',
    };

    if (editingId) {
      setMechanics((prev) =>
        prev.map((m) => (m.id === editingId ? { ...m, ...payload } : m))
      );
    } else {
      setMechanics((prev) => [
        { id: `mech-${Date.now()}`, ...payload, active: true },
        ...prev,
      ]);
    }
    setModalOpen(false);
  };

  const toggleActive = (id) => {
    setMechanics((prev) =>
      prev.map((m) => (m.id === id ? { ...m, active: !m.active } : m))
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#10233F]">Mechanics</h2>
            <p className="text-xs text-[#10233F]/65">
              Manage your service center technicians and availability.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1769D2] text-white text-sm font-medium hover:bg-[#1769D2]/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Mechanic
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#1769D2]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search mechanics by name or specialization..."
          className="w-full rounded-xl border border-[#1769D2]/20 bg-white pl-10 pr-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2] focus:ring-2 focus:ring-[#1769D2]/15"
        />
      </div>

      {/* Mechanic Cards / Empty State */}
      {visibleMechanics.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-10 text-center">
          <Users className="w-8 h-8 mx-auto text-[#1769D2]/50 mb-2" />
          <p className="text-sm font-medium text-[#10233F]">
            No mechanics found
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleMechanics.map((mech) => (
            <div
              key={mech.id}
              className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-[#1769D2]/35 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {mech.photo ? (
                      <img
                        src={mech.photo}
                        alt={mech.name}
                        className="w-12 h-12 rounded-full object-cover border border-[#1769D2]/20 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-[#10233F] text-white flex items-center justify-center text-sm font-semibold shrink-0">
                        {getInitials(mech.name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-[#10233F] truncate">
                        {mech.name}
                      </h3>
                      <p className="text-xs text-[#1769D2] font-medium flex items-center gap-1 truncate">
                        <Wrench className="w-3 h-3 shrink-0" />
                        {mech.specialization}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium border shrink-0 ${
                      mech.active
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {mech.active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <p className="text-xs text-[#10233F]/75 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#1769D2] shrink-0" />
                  {mech.availability}
                </p>
              </div>

              <div className="pt-3 border-t border-[#1769D2]/10 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(mech)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#10233F] hover:bg-[#F0F6FF] transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#1769D2]" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => toggleActive(mech.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#10233F] hover:bg-[#F0F6FF] transition-colors"
                >
                  <Power className="w-3.5 h-3.5 text-[#1769D2]" />
                  {mech.active ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Mechanic Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#10233F]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#1769D2]/15 w-full max-w-md p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[#10233F]">
                {editingId ? 'Edit Mechanic' : 'Add Mechanic'}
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
                  Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Karthik Gowda"
                  className="w-full rounded-xl border border-[#1769D2]/20 px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#10233F] mb-1">
                  Photo URL (optional)
                </label>
                <input
                  type="url"
                  value={form.photo}
                  onChange={(e) => setForm({ ...form, photo: e.target.value })}
                  placeholder="https://example.com/photo.jpg"
                  className="w-full rounded-xl border border-[#1769D2]/20 px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#10233F] mb-1">
                  Specialization *
                </label>
                <input
                  required
                  type="text"
                  value={form.specialization}
                  onChange={(e) =>
                    setForm({ ...form, specialization: e.target.value })
                  }
                  placeholder="e.g. Engine & Periodic Maintenance"
                  className="w-full rounded-xl border border-[#1769D2]/20 px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#10233F] mb-1">
                  Availability
                </label>
                <input
                  type="text"
                  value={form.availability}
                  onChange={(e) =>
                    setForm({ ...form, availability: e.target.value })
                  }
                  placeholder="Mon–Sat · 9:00 AM – 6:00 PM"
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
                  {editingId ? 'Save Changes' : 'Add Mechanic'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
