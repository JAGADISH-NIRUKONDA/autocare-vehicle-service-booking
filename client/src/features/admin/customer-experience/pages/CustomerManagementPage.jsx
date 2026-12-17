import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Users,
  UserCheck,
  UserX,
  DollarSign,
  Search,
  Car,
  Calendar,
  Clock,
  ShieldCheck,
  ShieldAlert,
  X,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import AdminPageContainer from '../../components/AdminPageContainer.jsx';
import AdminPageTitle from '../../components/AdminPageTitle.jsx';
import AdminKpiCard from '../../components/AdminKpiCard.jsx';
import AdminLoadingState from '../../components/AdminLoadingState.jsx';
import AdminEmptyState from '../../components/AdminEmptyState.jsx';
import {
  fetchAdminCustomers,
  fetchAdminCustomerDetail,
  updateAdminCustomerStatus,
} from '../services/customerManagementService.js';

const formatCurrency = (val) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(val || 0));

export default function CustomerManagementPage() {
  const prefersReduced = useReducedMotion();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [customers, setCustomers] = useState([]);
  const [summary, setSummary] = useState({ total: 0, active: 0, inactive: 0, totalSpent: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedId, setSelectedId] = useState('');
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailTab, setDetailTab] = useState('profile');
  const [statusReason, setStatusReason] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadDirectory = useCallback(async (q, status) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminCustomers({ q, status });
      setCustomers(data.customers || []);
      setSummary(data.summary || { total: 0, active: 0, inactive: 0, totalSpent: 0 });
    } catch (err) {
      setError(err.message || 'Failed to load customers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDirectory('', 'all');
  }, [loadDirectory]);

  const openCustomer = async (userId) => {
    setSelectedId(userId);
    setDetailTab('profile');
    setStatusReason('');
    setDetailLoading(true);
    try {
      const data = await fetchAdminCustomerDetail(userId);
      setDetail(data);
    } catch (err) {
      setError(err.message || 'Failed to load customer details.');
      setSelectedId('');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleToggleAccount = async () => {
    if (!detail?.profile?.userId) return;
    const current = detail.accountStatus?.status || 'active';
    const nextStatus = current === 'active' ? 'inactive' : 'active';
    setUpdatingStatus(true);
    try {
      const res = await updateAdminCustomerStatus(detail.profile.userId, {
        status: nextStatus,
        reason: statusReason,
      });
      setDetail((prev) => ({ ...prev, accountStatus: res.accountStatus }));
      setCustomers((prev) =>
        prev.map((c) =>
          c.userId === detail.profile.userId ? { ...c, accountStatus: nextStatus } : c
        )
      );
      setStatusReason('');
    } catch (err) {
      setError(err.message || 'Failed to update account status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <AdminPageContainer>
      <AdminPageTitle
        title="Customer Management"
        subtitle="Directory, vehicle garage records, spending summary, activity timeline, and account status controls."
      />

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="space-y-6"
      >
        {/* KPI Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AdminKpiCard title="Total Customers" value={summary.total} icon={<Users className="h-5 w-5" />} />
          <AdminKpiCard title="Active Accounts" value={summary.active} icon={<UserCheck className="h-5 w-5" />} />
          <AdminKpiCard title="Inactive Accounts" value={summary.inactive} icon={<UserX className="h-5 w-5" />} />
          <AdminKpiCard
            title="Customer Spend"
            value={formatCurrency(summary.totalSpent)}
            icon={<DollarSign className="h-5 w-5" />}
          />
        </div>

        {/* Search & Filter */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadDirectory(search, statusFilter);
          }}
          className="rounded-xl border bg-white p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between"
          style={{ borderColor: 'var(--admin-color-border)' }}
        >
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by customer name, email, phone, or ID..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1769D2]"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                loadDirectory(search, e.target.value);
              }}
              aria-label="Filter by account status"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
            <button
              type="submit"
              className="rounded-lg bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1358B3]"
            >
              Search
            </button>
          </div>
        </form>

        {/* Directory */}
        {loading && <AdminLoadingState message="Loading customer directory..." />}

        {!loading && error && (
          <div className="rounded-xl border border-rose-200 bg-white p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-rose-700">
              <AlertCircle className="h-5 w-5" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => loadDirectory(search, statusFilter)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </button>
          </div>
        )}

        {!loading && !error && customers.length === 0 && (
          <AdminEmptyState
            title="No customers match these filters"
            description="Adjust your search query or status filter to view customer records."
          />
        )}

        {!loading && !error && customers.length > 0 && (
          <div
            className="rounded-xl border bg-white overflow-hidden"
            style={{ borderColor: 'var(--admin-color-border)' }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Customer</th>
                    <th className="px-5 py-3 font-semibold">Contact</th>
                    <th className="px-5 py-3 font-semibold">Vehicles</th>
                    <th className="px-5 py-3 font-semibold">Bookings</th>
                    <th className="px-5 py-3 font-semibold">Total Spend</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customers.map((c) => (
                    <tr key={c.userId} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#10233F]">{c.fullName}</p>
                        <p className="text-xs text-slate-500 font-mono">{c.userId}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        <p>{c.email || '—'}</p>
                        <p>{c.phone || '—'}</p>
                      </td>
                      <td className="px-5 py-3.5">{c.vehicleCount}</td>
                      <td className="px-5 py-3.5">{c.bookingCount}</td>
                      <td className="px-5 py-3.5 font-semibold text-[#10233F]">
                        {formatCurrency(c.totalSpent)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            c.accountStatus === 'active'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {c.accountStatus}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openCustomer(c.userId)}
                          className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1769D2] hover:bg-blue-100"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </motion.div>

      {/* Customer Detail Drawer */}
      {selectedId && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#10233F]/40"
          role="dialog"
          aria-modal="true"
          aria-label="Customer details"
        >
          <div className="w-full max-w-xl bg-white h-full shadow-2xl p-6 overflow-y-auto space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-bold text-[#10233F]">
                  {detail?.profile?.fullName || 'Customer Details'}
                </h2>
                <p className="text-xs text-slate-500 font-mono">{selectedId}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedId('');
                  setDetail(null);
                }}
                aria-label="Close drawer"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {detailLoading || !detail ? (
              <AdminLoadingState message="Loading customer record..." />
            ) : (
              <>
                {/* Account Activation Control */}
                <div className="rounded-xl border border-slate-200 p-4 bg-slate-50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#10233F] inline-flex items-center gap-1.5">
                      {detail.accountStatus?.status === 'inactive' ? (
                        <ShieldAlert className="h-4 w-4 text-rose-600" />
                      ) : (
                        <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      )}
                      Account Status:{' '}
                      <span className="capitalize">{detail.accountStatus?.status || 'active'}</span>
                    </span>
                    <button
                      type="button"
                      disabled={updatingStatus}
                      onClick={handleToggleAccount}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-60 ${
                        detail.accountStatus?.status === 'inactive'
                          ? 'bg-emerald-600 hover:bg-emerald-700'
                          : 'bg-rose-600 hover:bg-rose-700'
                      }`}
                    >
                      {detail.accountStatus?.status === 'inactive'
                        ? 'Activate Account'
                        : 'Deactivate Account'}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={statusReason}
                    onChange={(e) => setStatusReason(e.target.value)}
                    placeholder="Optional audit reason for status change..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  />
                </div>

                {/* Drawer Tabs */}
                <div className="flex gap-2 border-b border-slate-200 pb-2">
                  {[
                    ['profile', 'Profile & Vehicles'],
                    ['bookings', 'Bookings & Spend'],
                    ['timeline', 'Activity Timeline'],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDetailTab(key)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        detailTab === key
                          ? 'bg-[#1769D2] text-white'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {detailTab === 'profile' && (
                  <div className="space-y-5">
                    <dl className="divide-y divide-slate-100 text-sm">
                      <div className="py-2.5 flex justify-between">
                        <dt className="text-slate-500">Email</dt>
                        <dd className="font-medium text-[#10233F]">{detail.profile.email || '—'}</dd>
                      </div>
                      <div className="py-2.5 flex justify-between">
                        <dt className="text-slate-500">Phone</dt>
                        <dd className="font-medium text-[#10233F]">{detail.profile.phone || '—'}</dd>
                      </div>
                      <div className="py-2.5 flex justify-between">
                        <dt className="text-slate-500">Saved Addresses</dt>
                        <dd className="font-medium text-[#10233F]">
                          {(detail.profile.addresses || []).length}
                        </dd>
                      </div>
                    </dl>

                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-[#10233F] inline-flex items-center gap-1.5">
                        <Car className="h-4 w-4 text-[#1769D2]" /> Registered Vehicles (
                        {detail.vehicles.length})
                      </h3>
                      {detail.vehicles.length === 0 ? (
                        <p className="text-xs text-slate-500">No vehicles registered.</p>
                      ) : (
                        <div className="space-y-2">
                          {detail.vehicles.map((v) => (
                            <div
                              key={v._id}
                              className="rounded-xl border border-slate-200 p-3 flex justify-between items-center text-sm"
                            >
                              <span className="font-medium text-[#10233F]">
                                {v.year} {v.make} {v.model}
                              </span>
                              <span className="text-xs font-mono font-semibold text-[#1769D2]">
                                {v.registrationNumber}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {detailTab === 'bookings' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="rounded-xl bg-slate-50 p-3">
                        <p className="text-xs text-slate-500">Bookings</p>
                        <p className="text-lg font-bold text-[#10233F]">
                          {detail.spendingSummary.totalBookings}
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-3">
                        <p className="text-xs text-slate-500">Total Spend</p>
                        <p className="text-lg font-bold text-[#1769D2]">
                          {formatCurrency(detail.spendingSummary.totalSpent)}
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-3">
                        <p className="text-xs text-slate-500">Avg Spend</p>
                        <p className="text-lg font-bold text-[#10233F]">
                          {formatCurrency(detail.spendingSummary.averageSpend)}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {detail.bookings.length === 0 ? (
                        <p className="text-xs text-slate-500">No bookings yet.</p>
                      ) : (
                        detail.bookings.map((b) => (
                          <div
                            key={b._id}
                            className="rounded-xl border border-slate-200 p-3 flex justify-between items-center text-xs"
                          >
                            <div>
                              <p className="font-semibold text-sm text-[#10233F]">{b.serviceName}</p>
                              <p className="text-slate-500 inline-flex items-center gap-1 mt-0.5">
                                <Calendar className="h-3 w-3" /> {b.scheduledDate} at {b.timeSlot}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-[#10233F]">
                                {formatCurrency(b.priceEstimate)}
                              </p>
                              <p className="capitalize text-[#1769D2] font-semibold">{b.status}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {detailTab === 'timeline' && (
                  <ol className="relative border-l-2 border-blue-100 ml-3 space-y-4">
                    {detail.timeline.length === 0 ? (
                      <p className="text-xs text-slate-500 pl-4">No activity events recorded.</p>
                    ) : (
                      detail.timeline.map((ev) => (
                        <li key={ev.id} className="pl-5 relative">
                          <span className="absolute -left-[7px] top-1 h-3 w-3 rounded-full bg-[#1769D2]" />
                          <p className="text-sm font-semibold text-[#10233F]">{ev.title}</p>
                          <p className="text-xs text-slate-600">{ev.detail}</p>
                          <p className="text-[11px] text-slate-400 inline-flex items-center gap-1 mt-0.5">
                            <Clock className="h-3 w-3" />
                            {ev.timestamp ? new Date(ev.timestamp).toLocaleString() : 'Recorded'}
                          </p>
                        </li>
                      ))
                    )}
                  </ol>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </AdminPageContainer>
  );
}
