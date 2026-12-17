import { CalendarCheck, CreditCard, MapPin, Users } from 'lucide-react';
import AdminKpiCard from '../components/AdminKpiCard.jsx';
import { useEffect, useState } from 'react';
import AdminDateRangeFilter from '../components/AdminDateRangeFilter.jsx';
import AdminPageContainer from '../components/AdminPageContainer.jsx';
import AdminPageTitle from '../components/AdminPageTitle.jsx';
import BookingStatusDistribution from '../components/BookingStatusDistribution.jsx';
import BookingTrendsChart from '../components/BookingTrendsChart.jsx';
import CustomerGrowthChart from '../components/CustomerGrowthChart.jsx';
import PendingApprovalsSummary from '../components/PendingApprovalsSummary.jsx';
import RevenueAnalyticsChart from '../components/RevenueAnalyticsChart.jsx';
import TopPerformingCenters from '../components/TopPerformingCenters.jsx';

const KPI_SLOTS = [
  { title: 'Total Users', value: '—', icon: Users },
  { title: 'Service Centers', value: '—', icon: MapPin },
  { title: 'Total Bookings', value: '—', icon: CalendarCheck },
  { title: 'Total Revenue', value: '—', icon: CreditCard },
];

const SECTION_STYLE = {
  backgroundColor: 'var(--admin-color-surface)',
  borderColor: 'var(--admin-color-border)',
  boxShadow: 'var(--admin-shadow-sm)',
};

function AdminOverviewPage() {
  const [dateRange, setDateRange] = useState(null);
  const [overview, setOverview] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [overviewError, setOverviewError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const fetchOverview = async () => {
      setOverviewLoading(true);
      setOverviewError('');

      try {
        const params = new URLSearchParams();
        if (dateRange?.startDate && dateRange?.endDate) {
          params.set('startDate', dateRange.startDate);
          params.set('endDate', dateRange.endDate);
        }

        const query = params.toString();
        const url = `/api/admin/overview${query ? `?${query}` : ''}`;
        const response = await fetch(url, { credentials: 'include' });

        if (!response.ok) {
          throw new Error(`Failed to load overview (${response.status})`);
        }

        const data = await response.json();
        if (!cancelled) {
          setOverview(data);
        }
      } catch (err) {
        if (!cancelled) {
          setOverviewError(err.message || 'Failed to load overview');
        }
      } finally {
        if (!cancelled) {
          setOverviewLoading(false);
        }
      }
    };

    fetchOverview();
    return () => {
      cancelled = true;
    };
  }, [dateRange]);

  return (
    <AdminPageContainer>
      <AdminPageTitle
        title="Overview"
        subtitle="Monitor and manage your AutoCare platform."
      />

      <div className="space-y-6">
        <AdminDateRangeFilter value={dateRange} onChange={setDateRange} />
        {/* KPI Cards Section */}
        <section aria-labelledby="overview-kpi-heading">
          <h2 id="overview-kpi-heading" className="sr-only">
            Key Metrics
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {KPI_SLOTS.map((slot) => {
              const Icon = slot.icon;
              return (
                <AdminKpiCard
                  key={slot.title}
                  title={slot.title}
                  value={slot.value}
                  icon={<Icon className="h-5 w-5" />}
                />
              );
            })}
          </div>
        </section>

        {/* Analytics Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <BookingTrendsChart dateRange={dateRange} />
          <BookingStatusDistribution dateRange={dateRange} />
        </div>

        {/* Customer Growth & Revenue Analytics */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <CustomerGrowthChart dateRange={dateRange} />
          <RevenueAnalyticsChart
            data={overview?.revenueSeries || []}
            totalRevenue={overview?.totals?.totalRevenue ?? 0}
            loading={overviewLoading}
            error={overviewError}
          />
        </div>

        {/* Pending Approvals Summary */}
        <PendingApprovalsSummary dateRange={dateRange} />

        {/* Top Performing Service Centers */}
        <TopPerformingCenters dateRange={dateRange} />

        {/* Recent Activity Section */}
        <section
          aria-labelledby="overview-activity-heading"
          className="rounded-xl border p-5 sm:p-6"
          style={SECTION_STYLE}
        >
          <h2
            id="overview-activity-heading"
            className="text-base font-semibold"
            style={{ color: 'var(--admin-color-text-primary)' }}
          >
            Recent Activity
          </h2>
          <div
            className="mt-4 min-h-40 rounded-lg border border-dashed p-4"
            style={{ borderColor: 'var(--admin-color-border)' }}
          />
        </section>
      </div>
    </AdminPageContainer>
  );
}

export default AdminOverviewPage;
