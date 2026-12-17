import { useState } from 'react';
import { Users, CheckCircle2, Clock } from 'lucide-react';

const MOCK_WORKLOAD = [
  {
    id: 'mech-1',
    name: 'Karthik Gowda',
    specialization: 'Engine & Maintenance',
    assigned: 6,
    completed: 4,
    pending: 2,
    capacity: 6,
    status: 'Busy',
  },
  {
    id: 'mech-2',
    name: 'Suresh Babu',
    specialization: 'AC & Electrical',
    assigned: 3,
    completed: 2,
    pending: 1,
    capacity: 6,
    status: 'Available',
  },
  {
    id: 'mech-3',
    name: 'Imran Khan',
    specialization: 'Detailing & Wash',
    assigned: 5,
    completed: 3,
    pending: 2,
    capacity: 6,
    status: 'Busy',
  },
  {
    id: 'mech-4',
    name: 'Deepak Nair',
    specialization: 'Wheel & Tire Care',
    assigned: 2,
    completed: 2,
    pending: 0,
    capacity: 6,
    status: 'Available',
  },
];

export default function OwnerStaffWorkload() {
  const [mechanicFilter, setMechanicFilter] = useState('All');

  const visible = MOCK_WORKLOAD.filter(
    (m) => mechanicFilter === 'All' || m.name === mechanicFilter
  );

  return (
    <div className="space-y-6">
      {/* Header & Mechanic Filter */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#10233F]">
              Staff Workload
            </h2>
            <p className="text-xs text-[#10233F]/65">
              Monitor mechanic job assignments and daily capacity.
            </p>
          </div>
        </div>

        <select
          value={mechanicFilter}
          onChange={(e) => setMechanicFilter(e.target.value)}
          className="rounded-xl border border-[#1769D2]/20 bg-white px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
          aria-label="Filter by mechanic"
        >
          <option value="All">All Mechanics</option>
          {MOCK_WORKLOAD.map((m) => (
            <option key={m.id} value={m.name}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {/* Workload Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visible.map((mech) => {
          const loadPercent = Math.min(
            100,
            Math.round((mech.assigned / mech.capacity) * 100)
          );
          const isBusy = mech.status === 'Busy';

          return (
            <div
              key={mech.id}
              className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-[#10233F]">
                    {mech.name}
                  </h3>
                  <p className="text-xs text-[#10233F]/65">
                    {mech.specialization}
                  </p>
                </div>
                <span
                  className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                    isBusy
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}
                >
                  {mech.status}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-[#F0F6FF]/70 p-2.5">
                  <p className="text-xs text-[#10233F]/65">Assigned</p>
                  <p className="text-base font-bold text-[#10233F]">
                    {mech.assigned}
                  </p>
                </div>
                <div className="rounded-lg bg-emerald-50 p-2.5">
                  <p className="text-xs text-emerald-700 flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Done
                  </p>
                  <p className="text-base font-bold text-emerald-800">
                    {mech.completed}
                  </p>
                </div>
                <div className="rounded-lg bg-amber-50 p-2.5">
                  <p className="text-xs text-amber-700 flex items-center justify-center gap-1">
                    <Clock className="w-3 h-3" /> Pending
                  </p>
                  <p className="text-base font-bold text-amber-800">
                    {mech.pending}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-[#10233F]/70">
                  <span>Workload</span>
                  <span>
                    {mech.assigned}/{mech.capacity} jobs ({loadPercent}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#F0F6FF] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isBusy ? 'bg-[#10233F]' : 'bg-[#1769D2]'
                    }`}
                    style={{ width: `${loadPercent}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
