import { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Clock } from 'lucide-react';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const MOCK_BOOKINGS_BY_DATE = {
  '2026-12-17': [
    {
      id: 'BK-1042',
      customer: 'Aarav Mehta',
      service: 'Full Interior & Exterior Wash',
      time: '10:00 AM',
      status: 'Completed',
    },
    {
      id: 'BK-1043',
      customer: 'Priya Nair',
      service: 'Periodic Maintenance',
      time: '11:30 AM',
      status: 'In Progress',
    },
  ],
  '2026-12-18': [
    {
      id: 'BK-1044',
      customer: 'Vikram Rao',
      service: 'AC Service & Filter Clean',
      time: '02:00 PM',
      status: 'Pending',
    },
    {
      id: 'BK-1045',
      customer: 'Sneha Kulkarni',
      service: 'Wheel Alignment & Balancing',
      time: '04:00 PM',
      status: 'Pending',
    },
  ],
  '2026-12-21': [
    {
      id: 'BK-1048',
      customer: 'Meera Iyer',
      service: 'Ceramic Paint Protection',
      time: '09:30 AM',
      status: 'Accepted',
    },
  ],
};

const formatDateKey = (year, month, day) =>
  `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

export default function OwnerBookingCalendar() {
  const today = new Date();
  const todayKey = formatDateKey(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const [viewDate, setViewDate] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLabel = viewDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const cells = [
    ...Array.from({ length: firstDayOfWeek }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const selectedBookings = MOCK_BOOKINGS_BY_DATE[selectedKey] || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex items-center gap-3 shadow-xs">
        <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
          <Calendar className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#10233F]">
            Booking Calendar
          </h2>
          <p className="text-xs text-[#10233F]/65">
            View scheduled bookings by date.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Calendar */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#10233F]">
              {monthLabel}
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month - 1, 1))}
                className="p-2 rounded-lg border border-[#1769D2]/20 text-[#10233F] hover:bg-[#F0F6FF]"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                className="p-2 rounded-lg border border-[#1769D2]/20 text-[#10233F] hover:bg-[#F0F6FF]"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-[#10233F]/60">
            {WEEKDAYS.map((d) => (
              <div key={d} className="py-1.5">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} className="h-14 sm:h-16" />;
              const key = formatDateKey(year, month, day);
              const count = (MOCK_BOOKINGS_BY_DATE[key] || []).length;
              const isToday = key === todayKey;
              const isSelected = key === selectedKey;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedKey(key)}
                  className={`h-14 sm:h-16 rounded-xl border p-1.5 flex flex-col items-center justify-between transition-colors ${
                    isSelected
                      ? 'bg-[#1769D2] text-white border-[#1769D2]'
                      : isToday
                      ? 'bg-[#F0F6FF] text-[#1769D2] border-[#1769D2] font-semibold'
                      : 'bg-white text-[#10233F] border-[#1769D2]/15 hover:bg-[#F0F6FF]/60'
                  }`}
                >
                  <span className="text-xs sm:text-sm">{day}</span>
                  {count > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-[#1769D2]/10 text-[#1769D2]'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Bookings */}
        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs space-y-4">
          <div className="border-b border-[#1769D2]/10 pb-3">
            <h3 className="text-sm font-semibold text-[#10233F]">
              Bookings for {selectedKey}
            </h3>
            <p className="text-xs text-[#10233F]/60">
              {selectedBookings.length} scheduled
            </p>
          </div>

          {selectedBookings.length === 0 ? (
            <p className="text-sm text-[#10233F]/60 py-6 text-center">
              No bookings on this date.
            </p>
          ) : (
            <div className="space-y-3">
              {selectedBookings.map((b) => (
                <div
                  key={b.id}
                  className="p-3.5 rounded-xl border border-[#1769D2]/15 bg-[#F0F6FF]/50 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1769D2]">
                      {b.id}
                    </span>
                    <span className="text-[11px] font-medium text-[#10233F]/75">
                      {b.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#10233F]">
                    {b.customer}
                  </p>
                  <p className="text-xs text-[#10233F]/75">{b.service}</p>
                  <p className="text-xs text-[#10233F]/60 flex items-center gap-1 pt-0.5">
                    <Clock className="w-3 h-3 text-[#1769D2]" />
                    {b.time}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
