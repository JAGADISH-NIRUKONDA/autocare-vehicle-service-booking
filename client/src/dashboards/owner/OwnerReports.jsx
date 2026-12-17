import { useState } from 'react';
import { BarChart3, CalendarCheck, CheckCircle2, Wallet } from 'lucide-react';

const REPORT_DATA = {
  Daily: {
    totalBookings: 24,
    completedJobs: 21,
    revenue: 32400,
    series: [
      { label: '9 AM', bookings: 3, revenue: 4200 },
      { label: '11 AM', bookings: 5, revenue: 6800 },
      { label: '1 PM', bookings: 4, revenue: 5100 },
      { label: '3 PM', bookings: 6, revenue: 8900 },
      { label: '5 PM', bookings: 6, revenue: 7400 },
    ],
  },
  Weekly: {
    totalBookings: 148,
    completedJobs: 126,
    revenue: 184500,
    series: [
      { label: 'Mon', bookings: 18, revenue: 21000 },
      { label: 'Tue', bookings: 24, revenue: 28500 },
      { label: 'Wed', bookings: 21, revenue: 24000 },
      { label: 'Thu', bookings: 29, revenue: 36000 },
      { label: 'Fri', bookings: 32, revenue: 41000 },
      { label: 'Sat', bookings: 24, revenue: 34000 },
    ],
  },
  Monthly: {
    totalBookings: 612,
    completedJobs: 564,
    revenue: 742000,
    series: [
      { label: 'Jul', bookings: 82, revenue: 98000 },
      { label: 'Aug', bookings: 95, revenue: 112000 },
      { label: 'Sep', bookings: 88, revenue: 105000 },
      { label: 'Oct', bookings: 110, revenue: 134000 },
      { label: 'Nov', bookings: 118, revenue: 143000 },
      { label: 'Dec', bookings: 119, revenue: 150000 },
    ],
  },
};

const SERVICE_PERFORMANCE = [
  { name: 'Full Foam Wash & Vacuum', bookings: 210, revenue: 125790, completion: '96%' },
  { name: 'Periodic Oil & Filter Change', bookings: 145, revenue: 362355, completion: '94%' },
  { name: 'AC Service & Cabin Filter', bookings: 98, revenue: 146902, completion: '91%' },
  { name: 'Ceramic Paint Protection', bookings: 42, revenue: 293958, completion: '98%' },
];

export default function OwnerReports() {
  const [period, setPeriod] = useState('Weekly');
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2026-12-17');

  const current = REPORT_DATA[period];
  const maxBookings = Math.max(...current.series.map((s) => s.bookings), 1);
  const maxRevenue = Math.max(...current.series.map((s) => s.revenue), 1);

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#10233F]">
              Performance Reports
            </h2>
            <p className="text-xs text-[#10233F]/65">
              Daily, weekly, and monthly bookings and revenue insights.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-xl bg-[#F0F6FF] p-1">
            {['Daily', 'Weekly', 'Monthly'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setPeriod(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  period === tab
                    ? 'bg-[#1769D2] text-white'
                    : 'text-[#10233F]/80 hover:text-[#10233F]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg border border-[#1769D2]/20 px-2.5 py-1.5 text-[#10233F]"
              aria-label="Start date"
            />
            <span className="text-[#10233F]/60">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-lg border border-[#1769D2]/20 px-2.5 py-1.5 text-[#10233F]"
              aria-label="End date"
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-[#10233F]/70">Total Bookings</p>
            <p className="text-2xl font-bold text-[#10233F] mt-1">
              {current.totalBookings}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#F0F6FF] text-[#1769D2] flex items-center justify-center">
            <CalendarCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-[#10233F]/70">Completed Jobs</p>
            <p className="text-2xl font-bold text-[#10233F] mt-1">
              {current.completedJobs}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-[#10233F]/70">Total Revenue</p>
            <p className="text-2xl font-bold text-[#10233F] mt-1">
              ₹{current.revenue.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#F0F6FF] text-[#1769D2] flex items-center justify-center">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Revenue & Booking Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs">
          <h3 className="text-sm font-semibold text-[#10233F] mb-4">
            {period} Bookings Trend
          </h3>
          <div className="h-44 flex items-end justify-between gap-2 pt-3">
            {current.series.map((item) => (
              <div
                key={item.label}
                className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
              >
                <span className="text-[11px] font-medium text-[#10233F]/70">
                  {item.bookings}
                </span>
                <div className="w-full max-w-[36px] flex-1 flex items-end">
                  <div
                    className="w-full rounded-t-md bg-[#1769D2]"
                    style={{
                      height: `${Math.round((item.bookings / maxBookings) * 100)}%`,
                    }}
                  />
                </div>
                <span className="text-[11px] text-[#10233F]/70">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs">
          <h3 className="text-sm font-semibold text-[#10233F] mb-4">
            {period} Revenue Trend
          </h3>
          <div className="h-44 flex items-end justify-between gap-2 pt-3">
            {current.series.map((item) => (
              <div
                key={item.label}
                className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
              >
                <span className="text-[11px] font-medium text-[#10233F]/70">
                  ₹{Math.round(item.revenue / 1000)}k
                </span>
                <div className="w-full max-w-[36px] flex-1 flex items-end">
                  <div
                    className="w-full rounded-t-md bg-[#10233F]"
                    style={{
                      height: `${Math.round((item.revenue / maxRevenue) * 100)}%`,
                    }}
                  />
                </div>
                <span className="text-[11px] text-[#10233F]/70">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Service Performance Summary */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-[#1769D2]/10">
          <h3 className="text-base font-semibold text-[#10233F]">
            Service Performance Summary
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F0F6FF]/70 text-xs font-semibold text-[#10233F]/70 uppercase tracking-wider">
                <th className="px-5 py-3">Service</th>
                <th className="px-5 py-3">Bookings</th>
                <th className="px-5 py-3">Revenue</th>
                <th className="px-5 py-3">Completion Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1769D2]/10 text-sm">
              {SERVICE_PERFORMANCE.map((row) => (
                <tr key={row.name} className="hover:bg-[#F0F6FF]/40">
                  <td className="px-5 py-3.5 font-medium text-[#10233F]">
                    {row.name}
                  </td>
                  <td className="px-5 py-3.5 text-[#10233F]/80">
                    {row.bookings}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-[#10233F]">
                    ₹{row.revenue.toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-3.5 text-emerald-700 font-medium">
                    {row.completion}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
