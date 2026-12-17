import { useState } from 'react';
import { UserCheck, Wrench, CheckCircle2, Clock } from 'lucide-react';

const AVAILABLE_MECHANICS = [
  { id: 'mech-1', name: 'Karthik Gowda', specialization: 'Engine & Maintenance' },
  { id: 'mech-2', name: 'Suresh Babu', specialization: 'AC & Electrical' },
  { id: 'mech-3', name: 'Imran Khan', specialization: 'Detailing & Wash' },
];

const INITIAL_ACCEPTED_BOOKINGS = [
  {
    id: 'BK-1043',
    customer: 'Priya Nair',
    vehicle: 'Honda City (KA-05-NB-8821)',
    service: 'Periodic Maintenance',
    date: '17 Dec 2026 · 11:30 AM',
    assignedMechanicId: 'mech-1',
  },
  {
    id: 'BK-1044',
    customer: 'Vikram Rao',
    vehicle: 'Tata Nexon (KA-03-HK-1904)',
    service: 'AC Service & Filter Clean',
    date: '18 Dec 2026 · 02:00 PM',
    assignedMechanicId: '',
  },
  {
    id: 'BK-1047',
    customer: 'Ananya Sharma',
    vehicle: 'Hyundai i20 (KA-01-XY-5520)',
    service: 'Full Foam Wash & Vacuum',
    date: '18 Dec 2026 · 04:30 PM',
    assignedMechanicId: '',
  },
];

export default function OwnerMechanicAssignment() {
  const [bookings, setBookings] = useState(INITIAL_ACCEPTED_BOOKINGS);
  const [selectedMechanics, setSelectedMechanics] = useState(
    INITIAL_ACCEPTED_BOOKINGS.reduce(
      (acc, b) => ({ ...acc, [b.id]: b.assignedMechanicId }),
      {}
    )
  );

  const handleAssign = (bookingId) => {
    const mechanicId = selectedMechanics[bookingId];
    if (!mechanicId) return;
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, assignedMechanicId: mechanicId } : b
      )
    );
  };

  const getMechanicName = (id) =>
    AVAILABLE_MECHANICS.find((m) => m.id === id)?.name || '';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex items-center gap-3 shadow-xs">
        <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
          <UserCheck className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#10233F]">
            Mechanic Assignment
          </h2>
          <p className="text-xs text-[#10233F]/65">
            Assign or reassign available mechanics to accepted bookings.
          </p>
        </div>
      </div>

      {/* Available Mechanics Summary */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-4 shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#1769D2] mb-2.5">
          Available Mechanics ({AVAILABLE_MECHANICS.length})
        </p>
        <div className="flex flex-wrap gap-2">
          {AVAILABLE_MECHANICS.map((m) => (
            <span
              key={m.id}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F0F6FF] text-xs font-medium text-[#10233F] border border-[#1769D2]/15"
            >
              <Wrench className="w-3.5 h-3.5 text-[#1769D2]" />
              {m.name} · <span className="text-[#10233F]/65">{m.specialization}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Accepted Bookings List */}
      <div className="space-y-3">
        {bookings.map((booking) => {
          const isAssigned = Boolean(booking.assignedMechanicId);
          const assignedName = getMechanicName(booking.assignedMechanicId);
          const draftMechanicId = selectedMechanics[booking.id] || '';

          return (
            <div
              key={booking.id}
              className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-semibold text-[#1769D2]">
                    {booking.id}
                  </span>
                  <h3 className="text-base font-semibold text-[#10233F]">
                    {booking.customer}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      isAssigned
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {isAssigned ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" />
                        Assigned to {assignedName}
                      </>
                    ) : (
                      <>
                        <Clock className="w-3 h-3" />
                        Unassigned
                      </>
                    )}
                  </span>
                </div>

                <p className="text-sm text-[#10233F]/80">
                  {booking.service} · {booking.vehicle}
                </p>
                <p className="text-xs text-[#10233F]/60">{booking.date}</p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <select
                  value={draftMechanicId}
                  onChange={(e) =>
                    setSelectedMechanics((prev) => ({
                      ...prev,
                      [booking.id]: e.target.value,
                    }))
                  }
                  className="rounded-xl border border-[#1769D2]/20 bg-white px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
                >
                  <option value="">Select mechanic...</option>
                  {AVAILABLE_MECHANICS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.specialization})
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={!draftMechanicId}
                  onClick={() => handleAssign(booking.id)}
                  className="px-4 py-2 rounded-xl bg-[#1769D2] text-white text-sm font-medium hover:bg-[#1769D2]/90 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  {isAssigned ? 'Reassign' : 'Assign'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
