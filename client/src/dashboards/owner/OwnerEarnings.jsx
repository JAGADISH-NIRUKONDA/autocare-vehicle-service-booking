import { useState } from 'react';
import { Wallet, TrendingUp, Clock, BarChart3 } from 'lucide-react';

const KPI_CARDS = [
  {
    id: 'total',
    label: 'Total Earnings',
    value: '₹4,82,500',
    sub: 'Lifetime revenue',
    icon: Wallet,
  },
  {
    id: 'month',
    label: 'This Month',
    value: '₹1,84,500',
    sub: '+18% vs last month',
    icon: TrendingUp,
  },
  {
    id: 'pending',
    label: 'Pending Payout',
    value: '₹24,800',
    sub: 'Scheduled for Friday',
    icon: Clock,
  },
];

const MONTHLY_REVENUE = [
  { month: 'Jul', amount: 52000 },
  { month: 'Aug', amount: 64000 },
  { month: 'Sep', amount: 58000 },
  { month: 'Oct', amount: 74000 },
  { month: 'Nov', amount: 82000 },
  { month: 'Dec', amount: 94500 },
];

const TRANSACTIONS = [
  {
    id: 'TXN-9012',
    customer: 'Aarav Mehta',
    service: 'Full Interior & Exterior Wash',
    date: '2026-12-17',
    amount: 999,
    status: 'Settled',
  },
  {
    id: 'TXN-9011',
    customer: 'Priya Nair',
    service: 'Periodic Maintenance',
    date: '2026-12-16',
    amount: 4499,
    status: 'Pending',
  },
  {
    id: 'TXN-9010',
    customer: 'Vikram Rao',
    service: 'AC Service & Filter Clean',
    date: '2026-12-12',
    amount: 1499,
    status: 'Settled',
  },
  {
    id: 'TXN-9009',
    customer: 'Rohan Verma',
    service: 'Ceramic Paint Protection',
    date: '2026-11-28',
    amount: 8999,
    status: 'Settled',
  },
];

const DATE_FILTERS = ['All', 'This Month', 'Last Month'];

export default function OwnerEarnings() {
  const [dateFilter, setDateFilter] = useState('All');
  const maxRevenue = Math.max(...MONTHLY_REVENUE.map((m) => m.amount), 1);

  const filteredTransactions = TRANSACTIONS.filter((t) => {
    if (dateFilter === 'This Month') return t.date.startsWith('2026-12');
    if (dateFilter === 'Last Month') return t.date.startsWith('2026-11');
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#10233F]">Earnings</h2>
            <p className="text-xs text-[#10233F]/65">
              Track revenue, monthly trends, and payout settlements.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {DATE_FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setDateFilter(filter)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                dateFilter === filter
                  ? 'bg-[#1769D2] text-white'
                  : 'bg-[#F0F6FF] text-[#10233F]/80 hover:bg-[#1769D2]/15'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {KPI_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs"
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
                {card.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Monthly Revenue Chart */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#1769D2]" />
            <h3 className="text-base font-semibold text-[#10233F]">
              Monthly Revenue
            </h3>
          </div>
          <span className="text-xs text-[#10233F]/60">Last 6 months</span>
        </div>

        <div className="h-48 flex items-end justify-between gap-2 sm:gap-4 pt-4">
          {MONTHLY_REVENUE.map((item) => {
            const heightPercent = Math.round((item.amount / maxRevenue) * 100);
            return (
              <div
                key={item.month}
                className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
              >
                <span className="text-[11px] font-medium text-[#10233F]/70">
                  ₹{Math.round(item.amount / 1000)}k
                </span>
                <div className="w-full max-w-[44px] flex-1 flex items-end">
                  <div
                    className="w-full rounded-t-lg bg-[#1769D2] hover:bg-[#10233F] transition-colors"
                    style={{ height: `${heightPercent}%` }}
                    title={`${item.month}: ₹${item.amount.toLocaleString('en-IN')}`}
                  />
                </div>
                <span className="text-xs font-medium text-[#10233F]/70">
                  {item.month}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Transactions Table */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-[#1769D2]/10 flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#10233F]">
            Recent Transactions
          </h3>
          <span className="text-xs text-[#10233F]/60">
            {filteredTransactions.length} records
          </span>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#10233F]/60">
            No transactions for the selected period.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F0F6FF]/70 text-xs font-semibold text-[#10233F]/70 uppercase tracking-wider">
                  <th className="px-5 py-3">Transaction ID</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Service</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1769D2]/10 text-sm">
                {filteredTransactions.map((txn) => (
                  <tr
                    key={txn.id}
                    className="hover:bg-[#F0F6FF]/40 transition-colors"
                  >
                    <td className="px-5 py-3.5 font-medium text-[#1769D2] whitespace-nowrap">
                      {txn.id}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-[#10233F] whitespace-nowrap">
                      {txn.customer}
                    </td>
                    <td className="px-5 py-3.5 text-[#10233F]/80">
                      {txn.service}
                    </td>
                    <td className="px-5 py-3.5 text-[#10233F]/70 whitespace-nowrap">
                      {txn.date}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#10233F] whitespace-nowrap">
                      ₹{txn.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          txn.status === 'Settled'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {txn.status}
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
