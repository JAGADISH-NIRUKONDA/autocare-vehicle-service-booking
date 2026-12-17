import { useState } from 'react';
import { CalendarCheck, Search, Eye, X } from 'lucide-react';

const STATUS_FILTERS = ['All', 'Pending', 'Accepted', 'Completed', 'Rejected'];

const INITIAL_BOOKINGS = [
  {
    id: 'BK-1042',
    customer: 'Aarav Mehta',
    phone: '+91 98765 43210',
    vehicle: 'Hyundai Creta (KA-01-MJ-4412)',
    service: 'Full Interior & Exterior Wash',
    date: '2026-12-17',
    timeSlot: '10:00 AM - 11:00 AM',
    amount: 999,
    status: 'Completed',
    notes: 'Customer requested extra dashboard polish.',
  },
  {
    id: 'BK-1043',
    customer: 'Priya Nair',
    phone: '+91 98112 34567',
    vehicle: 'Honda City (KA-05-NB-8821)',
    service: 'Periodic Maintenance',
    date: '2026-12-17',
    timeSlot: '11:30 AM - 01:00 PM',
    amount: 4499,
    status: 'Accepted',
    notes: 'Synthetic oil replacement.',
  },
  {
    id: 'BK-1044',
    customer: 'Vikram Rao',
    phone: '+91 99001 22334',
    vehicle: 'Tata Nexon (KA-03-HK-1904)',
    service: 'AC Service & Filter Clean',
    date: '2026-12-18',
    timeSlot: '02:00 PM - 03:00 PM',
    amount: 1499,
    status: 'Pending',
    notes: 'Weak cooling reported.',
  },
  {
    id: 'BK-1045',
    customer: 'Sneha Kulkarni',
    phone: '+91 97410 55678',
    vehicle: 'Maruti Swift (KA-02-AB-7730)',
    service: 'Wheel Alignment & Balancing',
    date: '2026-12-18',
    timeSlot: '04:00 PM - 05:00 PM',
    amount: 850,
    status: 'Pending',
    notes: 'Steering pulls slightly to the left.',
  },
  {
    id: 'BK-1046',
    customer: 'Rohan Verma',
    phone: '+91 98220 11223',
    vehicle: 'Kia Seltos (KA-04-CD-3319)',
    service: 'Ceramic Paint Protection',
    date: '2026-12-16',
    timeSlot: '09:30 AM - 01:30 PM',
    amount: 8999,
    status: 'Rejected',
    notes: 'Slot unavailable.',
  },
];

const STATUS_STYLES = {
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Accepted: 'bg-[#F0F6FF] text-[#1769D2] border-[#1769D2]/25',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
};

export default function OwnerBookings() {
  const [bookings] = useState(INITIAL_BOOKINGS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);

  const filtered = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
    const matchesDate = !dateFilter || b.date === dateFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || b.customer.toLowerCase().includes(q);
    return matchesStatus && matchesDate && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex items-center gap-3 shadow-xs">
        <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
          <CalendarCheck className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#10233F]">Bookings</h2>
          <p className="text-xs text-[#10233F]/65">
            View and filter customer service bookings.
          </p>
        </div>
      </div>

      {/* Search, Date & Status Filters */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#1769D2]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by customer name..."
                className="w-full rounded-xl border border-[#1769D2]/20 bg-white pl-10 pr-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2] focus:ring-2 focus:ring-[#1769D2]/15"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="rounded-xl border border-[#1769D2]/20 bg-white px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
                aria-label="Filter by date"
              />
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter('')}
                  className="text-xs font-medium text-[#1769D2] hover:underline"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <span className="text-xs font-medium text-[#10233F]/70">
            {filtered.length} {filtered.length === 1 ? 'booking' : 'bookings'} found
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === status
                  ? 'bg-[#1769D2] text-white'
                  : 'bg-white text-[#10233F]/80 border border-[#1769D2]/15 hover:bg-[#F0F6FF]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Bookings Table */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#10233F]/60">
            No bookings match your search or filter.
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
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1769D2]/10 text-sm">
                {filtered.map((booking) => (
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
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedBooking(booking)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1769D2] bg-[#F0F6FF] hover:bg-[#1769D2] hover:text-white transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-[#10233F]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#1769D2]/15 w-full max-w-md p-6 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-[#1769D2]/10 pb-3">
              <div>
                <h3 className="text-base font-semibold text-[#10233F]">
                  Booking {selectedBooking.id}
                </h3>
                <p className="text-xs text-[#10233F]/60">
                  {selectedBooking.date} · {selectedBooking.timeSlot}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="p-1.5 rounded-lg text-[#10233F]/60 hover:bg-[#F0F6FF]"
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#10233F]/60">Customer</dt>
                <dd className="font-medium text-[#10233F] text-right">
                  {selectedBooking.customer}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#10233F]/60">Phone</dt>
                <dd className="text-[#10233F] text-right">
                  {selectedBooking.phone}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#10233F]/60">Vehicle</dt>
                <dd className="text-[#10233F] text-right">
                  {selectedBooking.vehicle}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#10233F]/60">Service</dt>
                <dd className="text-[#10233F] text-right">
                  {selectedBooking.service}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#10233F]/60">Amount</dt>
                <dd className="font-semibold text-[#10233F] text-right">
                  ₹{selectedBooking.amount.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#10233F]/60">Status</dt>
                <dd>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      STATUS_STYLES[selectedBooking.status]
                    }`}
                  >
                    {selectedBooking.status}
                  </span>
                </dd>
              </div>
              {selectedBooking.notes && (
                <div className="pt-2 border-t border-[#1769D2]/10">
                  <dt className="text-xs text-[#10233F]/60 mb-1">Notes</dt>
                  <dd className="text-xs text-[#10233F]/85 bg-[#F0F6FF]/60 rounded-lg p-2.5">
                    {selectedBooking.notes}
                  </dd>
                </div>
              )}
            </dl>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="px-4 py-2 rounded-xl bg-[#1769D2] text-sm font-medium text-white hover:bg-[#1769D2]/90"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
