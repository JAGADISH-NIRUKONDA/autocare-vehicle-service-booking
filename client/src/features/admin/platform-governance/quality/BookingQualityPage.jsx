import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  Clock,
  MessageSquareWarning,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import AdminDateRangeFilter from '../../components/AdminDateRangeFilter.jsx';
import AdminEmptyState from '../../components/AdminEmptyState.jsx';
import AdminKpiCard from '../../components/AdminKpiCard.jsx';
import AdminLoadingState from '../../components/AdminLoadingState.jsx';
import AdminPageContainer from '../../components/AdminPageContainer.jsx';
import AdminPageTitle from '../../components/AdminPageTitle.jsx';
import '../../styles/admin-tokens.css';

function BookingQualityPage() {
  const [dateRange, setDateRange] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchQuality = useCallback(async (range, status) => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();
      if (range?.startDate && range?.endDate) {
        params.set('startDate', range.startDate);
        params.set('endDate', range.endDate);
      }
      if (status) {
        params.set('status', status);
      }

      const query = params.toString();
      const response = await fetch(
        `/api/admin/quality/bookings${query ? `?${query}` : ''}`,
        { credentials: 'include' }
      );
      if (!response.ok) {
        throw new Error(`Failed to load booking quality analytics (${response.status})`);
      }
      const payload = await response.json();
      setData(payload?.data || null);
    } catch (err) {
      setError(err.message || 'Failed to load booking quality analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuality(dateRange, statusFilter);
  }, [fetchQuality, dateRange, statusFilter]);

  const actions = (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label="Filter by booking status"
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        className="h-9 rounded-lg border px-3 text-xs font-medium outline-none"
        style={{
          backgroundColor: 'var(--admin-color-surface)',
          borderColor: 'var(--admin-color-border)',
          color: 'var(--admin-color-text-primary)',
        }}
      >
        <option value="">All Statuses</option>
        <option value="pending">Pending</option>
        <option value="confirmed">Confirmed</option>
        <option value="in_progress">In Progress</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <button
        type="button"
        onClick={() => fetchQuality(dateRange, statusFilter)}
        disabled={loading}
        className="inline-flex h-9 items-center gap-2 rounded-lg border px-3.5 text-sm font-medium transition-colors hover:bg-slate-100 disabled:opacity-50"
        style={{
          backgroundColor: 'var(--admin-color-surface)',
          borderColor: 'var(--admin-color-border)',
          color: 'var(--admin-color-text-primary)',
        }}
      >
        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
        <span>Refresh</span>
      </button>
    </div>
  );

  return (
    <AdminPageContainer>
      <AdminPageTitle
        title="Booking Quality Analytics"
        subtitle="Monitor booking completion, cancellations, delays, and customer complaints."
        action={actions}
      />

      <div className="space-y-6">
        <AdminDateRangeFilter value={dateRange} onChange={setDateRange} />

        {loading ? (
          <AdminLoadingState label="Loading booking quality analytics..." size="medium" />
        ) : error ? (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-xl border p-4 text-sm"
            style={{
              backgroundColor: 'var(--admin-color-danger-bg)',
              borderColor: 'var(--admin-color-danger)',
              color: 'var(--admin-color-danger)',
            }}
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : !data ? (
          <AdminEmptyState
            title="No booking quality data"
            description="Booking quality metrics will appear here once bookings are recorded."
            icon={<CalendarCheck className="h-6 w-6" />}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <AdminKpiCard
                title="Total Bookings"
                value={data.kpis.totalBookings}
                icon={<CalendarCheck className="h-5 w-5" />}
              />
              <AdminKpiCard
                title="Completed Bookings"
                value={`${data.kpis.completedBookings} (${data.kpis.completionRate}%)`}
                icon={<CheckCircle2 className="h-5 w-5" />}
              />
              <AdminKpiCard
                title="Cancelled Bookings"
                value={`${data.kpis.cancelledBookings} (${data.kpis.cancellationRate}%)`}
                icon={<XCircle className="h-5 w-5" />}
              />
              <AdminKpiCard
                title="Total Complaints"
                value={data.kpis.totalComplaints}
                icon={<MessageSquareWarning className="h-5 w-5" />}
              />
            </div>

            {data.delayLimitation && (
              <div
                className="flex items-center gap-2.5 rounded-xl border p-4 text-xs"
                style={{
                  backgroundColor: 'var(--admin-color-surface)',
                  borderColor: 'var(--admin-color-border)',
                  color: 'var(--admin-color-text-secondary)',
                }}
              >
                <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{data.delayLimitation}</span>
              </div>
            )}
          </>
        )}
      </div>
    </AdminPageContainer>
  );
}

export default BookingQualityPage;
