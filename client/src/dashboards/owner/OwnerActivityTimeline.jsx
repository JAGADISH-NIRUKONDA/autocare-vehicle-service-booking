import { useState } from 'react';
import {
  Activity,
  CalendarCheck,
  Wrench,
  UserCheck,
  Clock,
} from 'lucide-react';

const FILTERS = ['All', 'Bookings', 'Services', 'Mechanics'];

const MOCK_ACTIVITIES = [
  {
    id: 'act-1',
    type: 'Bookings',
    title: 'Booking BK-1044 Requested',
    description: 'Vikram Rao requested AC Service & Filter Clean for 18 Dec.',
    date: '17 Dec 2026',
    time: '04:15 PM',
  },
  {
    id: 'act-2',
    type: 'Mechanics',
    title: 'Mechanic Assigned to BK-1043',
    description: 'Karthik Gowda assigned to Periodic Maintenance (Honda City).',
    date: '17 Dec 2026',
    time: '02:30 PM',
  },
  {
    id: 'act-3',
    type: 'Services',
    title: 'Service Price Updated',
    description: 'Ceramic Paint Protection updated to ₹6,999.',
    date: '17 Dec 2026',
    time: '11:45 AM',
  },
  {
    id: 'act-4',
    type: 'Bookings',
    title: 'Booking BK-1042 Completed',
    description: 'Full Interior & Exterior Wash marked completed.',
    date: '16 Dec 2026',
    time: '05:50 PM',
  },
  {
    id: 'act-5',
    type: 'Mechanics',
    title: 'New Mechanic Added',
    description: 'Deepak Nair added under Wheel & Tire Care.',
    date: '15 Dec 2026',
    time: '10:20 AM',
  },
];

const TYPE_ICONS = {
  Bookings: CalendarCheck,
  Services: Wrench,
  Mechanics: UserCheck,
};

export default function OwnerActivityTimeline() {
  const [filter, setFilter] = useState('All');

  const visible = MOCK_ACTIVITIES.filter(
    (a) => filter === 'All' || a.type === filter
  );

  return (
    <div className="space-y-6">
      {/* Header & Type Filters */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#10233F]">
              Activity Timeline
            </h2>
            <p className="text-xs text-[#10233F]/65">
              Chronological log of bookings, service changes, and assignments.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === f
                  ? 'bg-[#1769D2] text-white'
                  : 'bg-[#F0F6FF] text-[#10233F]/80 hover:bg-[#1769D2]/15'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Chronological Timeline */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs">
        {visible.length === 0 ? (
          <p className="text-center text-sm text-[#10233F]/60 py-8">
            No activities found for this filter.
          </p>
        ) : (
          <ol className="relative border-l-2 border-[#1769D2]/20 ml-4 space-y-6">
            {visible.map((item) => {
              const Icon = TYPE_ICONS[item.type] || Activity;
              return (
                <li key={item.id} className="ml-6 relative">
                  <span className="absolute -left-[35px] top-0.5 w-7 h-7 rounded-full bg-[#F0F6FF] border border-[#1769D2]/30 text-[#1769D2] flex items-center justify-center">
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <h3 className="text-sm font-semibold text-[#10233F]">
                      {item.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs text-[#10233F]/60">
                      <Clock className="w-3 h-3 text-[#1769D2]" />
                      {item.date} · {item.time}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#10233F]/75 mt-1">
                    {item.description}
                  </p>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}
