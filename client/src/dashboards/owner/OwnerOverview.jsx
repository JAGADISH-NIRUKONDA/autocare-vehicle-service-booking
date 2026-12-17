import { useState } from 'react';
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  Wallet,
  AlertCircle,
  BarChart3,
} from 'lucide-react';

const KPI_CARDS = [
  {
    id: 'total-bookings',
    label: 'Total Bookings',
    value: '148',
    change: '+12% vs last week',
    icon: CalendarCheck,
  },
  {
    id: 'pending-requests',
    label: 'Pending Requests',
    value: '14',
    change: '4 awaiting confirmation',
    icon: Clock,
  },
  {
    id: 'completed-jobs',
    label: 'Completed Jobs',
    value: '126',
    change: '94% on-time rate',
    icon: CheckCircle2,
  },
  {
    id: 'total-earnings',
    label: 'Total Earnings',
    value: '₹1,84,500',
    change: '+18% this month',
    icon: Wallet,
  },
];

const WEEKLY_ACTIVITY = [
  { day: 'Mon', bookings: 18 },
  { day: 'Tue', bookings: 24 },
  { day: 'Wed', bookings: 21 },
  { day: 'Thu', bookings: 29 },
  { day: 'Fri', bookings: 32 },
  { day: 'Sat', bookings: 38 },
  { day: 'Sun', bookings: 26 },
];

const RECENT_BOOKINGS = [
  {
    id: 'BK-1042',
    customer: 'Aarav Mehta',
    vehicle: 'Hyundai Creta (KA-01-MJ-4412)',
    service: 'Full Interior & Exterior Wash',
    date: '17 Dec 2026',
    status: 'Completed',
  },
  {
    id: 'BK-1043',
    customer: 'Priya Nair',
    vehicle: 'Honda City (KA-05-NB-8821)',
    service: 'Periodic Maintenance',
    date: '17 Dec 2026',
    status: 'In Progress',
  },
  {
    id: 'BK-1044',
    customer: 'Vikram Rao',
    vehicle: 'Tata Nexon (KA-03-HK-1904)',
    service: 'AC Service & Filter Clean',
    date: '18 Dec 2026',
    status: 'Pending',
  },
  {
    id: 'BK-1045',
    customer: 'Sneha Kulkarni',
    vehicle: 'Maruti Swift (KA-02-AB-7730)',
    service: 'Wheel Alignment & Balancing',
    date: '18 Dec 2026',
    status: 'Pending',
  },
];

const STATUS_STYLES = {
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'In Progress': 'bg-[#F0F6FF] text-[#1769D2] border-[#1769D2]/25',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
};

export default function OwnerOverview() {
  const [isLoading] = useState(false);
  const [bookings] = useState(RECENT_BOOKINGS);
  const maxBookings = Math.max(...WEEKLY_ACTIVITY.map((d) => d.bookings), 1);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-14 rounded-xl bg-white border border-[#1769D2]/15" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 rounded-xl bg-white border border-[#1769D2]/15"
            />
          ))}
        </div>
        <div className="h-64 rounded-xl bg-white border border-[#1769D2]/15" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Service-Center Approval Status Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-amber-900">
        <div className="flex items-start sm:items-center gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
          <div>
            <p className="text-sm font-semibold">
              Center Approval Status: Pending Verification
            </p>
            <p className="text-xs text-amber-800/80">
              Your service center profile is under review by AutoCare admin.
            </p>
          </div>
        </div>
        <span className="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
          Pending
        </span>
      </div>

      {/* Four KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {KPI_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs hover:border-[#1769D2]/35 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#10233F]/70">
                  {card.label}
                </span>
                <div className="w-9 h-9 rounded-lg bg-[#F0F6FF] text-[#1769D2] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#10233F]">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-[#1769D2] font-medium">
                {card.change}
              </p>
            </div>
          );
        })}
      </div>

      {/* Weekly Booking Activity Chart */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-5 h-5 text-[#1769D2]" />
            <h2 className="text-base font-semibold text-[#10233F]">
              Weekly Booking Activity
            </h2>
          </div>
          <span className="text-xs text-[#10233F]/60">Last 7 days</span>
        </div>

        <div className="h-48 flex items-end justify-between gap-2 sm:gap-4 pt-4">
          {WEEKLY_ACTIVITY.map((item) => {
            const heightPercent = Math.round(
              (item.bookings / maxBookings) * 100
            );
            return (
              <div
                key={item.day}
                className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
              >
                <span className="text-xs font-medium text-[#10233F]/70">
                  {item.bookings}
                </span>
                <div className="w-full max-w-[40px] flex-1 flex items-end">
                  <div
                    className="w-full rounded-t-lg bg-[#1769D2] hover:bg-[#10233F] transition-colors"
                    style={{ height: `${heightPercent}%` }}
                    title={`${item.day}: ${item.bookings} bookings`}
                  />
                </div>
                <span className="text-xs font-medium text-[#10233F]/70">
                  {item.day}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-[#1769D2]/10 flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#10233F]">
            Recent Bookings
          </h2>
          <span className="text-xs text-[#10233F]/60">
            {bookings.length} total
          </span>
        </div>

        {bookings.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#10233F]/60">
            No recent bookings found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F0F6FF]/70 text-xs font-semibold text-[#10233F]/70 uppercase tracking-wider">
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Service</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1769D2]/10 text-sm">
                {bookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="hover:bg-[#F0F6FF]/40 transition-colors"
                  >
                    <td className="px-5 py-3.5 font-medium text-[#10233F] whitespace-nowrap">
                      {booking.customer}
                    </td>
                    <td className="px-5 py-3.5 text-[#10233F]/80 whitespace-nowrap">
                      {booking.vehicle}
                    </td>
                    <td className="px-5 py-3.5 text-[#10233F]/80">
                      {booking.service}
                    </td>
                    <td className="px-5 py-3.5 text-[#10233F]/70 whitespace-nowrap">
                      {booking.date}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          STATUS_STYLES[booking.status] ||
                          'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
