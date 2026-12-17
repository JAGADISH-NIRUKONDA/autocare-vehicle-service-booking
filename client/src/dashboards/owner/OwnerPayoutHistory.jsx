import { useState } from 'react';
import { Wallet, Search, Eye, X } from 'lucide-react';

const STATUS_FILTERS = ['All', 'Completed', 'Pending', 'Failed'];

const MOCK_PAYOUTS = [
  {
    id: 'PAY-4018',
    date: '15 Dec 2026',
    amount: 42500,
    status: 'Completed',
    account: 'HDFC Bank •••• 4821',
    reference: 'UTR9920184721',
    bookingsCount: 18,
  },
  {
    id: 'PAY-4019',
    date: '17 Dec 2026',
    amount: 24800,
    status: 'Pending',
    account: 'HDFC Bank •••• 4821',
    reference: 'Scheduled for 19 Dec 2026',
    bookingsCount: 11,
  },
  {
    id: 'PAY-4015',
    date: '08 Dec 2026',
    amount: 31200,
    status: 'Completed',
    account: 'HDFC Bank •••• 4821',
    reference: 'UTR9920178842',
    bookingsCount: 14,
  },
  {
    id: 'PAY-4012',
    date: '01 Dec 2026',
    amount: 19400,
    status: 'Failed',
    account: 'HDFC Bank •••• 4821',
    reference: 'Bank gateway timeout — retried',
    bookingsCount: 9,
  },
];

const STATUS_STYLES = {
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Failed: 'bg-red-50 text-red-700 border-red-200',
};

export default function OwnerPayoutHistory() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedPayout, setSelectedPayout] = useState(null);

  const filtered = MOCK_PAYOUTS.filter((p) => {
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.id.toLowerCase().includes(q) ||
      p.reference.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex items-center gap-3 shadow-xs">
        <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
          <Wallet className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#10233F]">
            Payout History
          </h2>
          <p className="text-xs text-[#10233F]/65">
            Track settlement transfers and payout statuses.
          </p>
        </div>
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#1769D2]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by payout ID or reference..."
            className="w-full rounded-xl border border-[#1769D2]/20 bg-white pl-10 pr-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2] focus:ring-2 focus:ring-[#1769D2]/15"
          />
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

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#10233F]/60">
            No payouts match your search or filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F0F6FF]/70 text-xs font-semibold text-[#10233F]/70 uppercase tracking-wider">
                  <th className="px-5 py-3">Payout ID</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1769D2]/10 text-sm">
                {filtered.map((payout) => (
                  <tr
                    key={payout.id}
                    className="hover:bg-[#F0F6FF]/40 transition-colors"
                  >
                    <td className="px-5 py-3.5 font-semibold text-[#1769D2] whitespace-nowrap">
                      {payout.id}
                    </td>
                    <td className="px-5 py-3.5 text-[#10233F]/80 whitespace-nowrap">
                      {payout.date}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#10233F] whitespace-nowrap">
                      ₹{payout.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          STATUS_STYLES[payout.status]
                        }`}
                      >
                        {payout.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedPayout(payout)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1769D2] bg-[#F0F6FF] hover:bg-[#1769D2] hover:text-white transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payout Details Modal */}
      {selectedPayout && (
        <div className="fixed inset-0 z-50 bg-[#10233F]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#1769D2]/15 w-full max-w-md p-6 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-[#1769D2]/10 pb-3">
              <div>
                <h3 className="text-base font-semibold text-[#10233F]">
                  Payout {selectedPayout.id}
                </h3>
                <p className="text-xs text-[#10233F]/60">
                  {selectedPayout.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPayout(null)}
                className="p-1.5 rounded-lg text-[#10233F]/60 hover:bg-[#F0F6FF]"
                aria-label="Close payout details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#10233F]/60">Amount</dt>
                <dd className="font-bold text-[#10233F]">
                  ₹{selectedPayout.amount.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#10233F]/60">Status</dt>
                <dd>
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      STATUS_STYLES[selectedPayout.status]
                    }`}
                  >
                    {selectedPayout.status}
                  </span>
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#10233F]/60">Bank Account</dt>
                <dd className="text-[#10233F]">{selectedPayout.account}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#10233F]/60">Bookings Included</dt>
                <dd className="text-[#10233F]">
                  {selectedPayout.bookingsCount}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#10233F]/60">Reference</dt>
                <dd className="text-[#10233F] text-right">
                  {selectedPayout.reference}
                </dd>
              </div>
            </dl>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedPayout(null)}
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
