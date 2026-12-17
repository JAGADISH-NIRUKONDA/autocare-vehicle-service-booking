import AdminPageContainer from '../components/AdminPageContainer.jsx';
import AdminPageTitle from '../components/AdminPageTitle.jsx';
import BookingStatusDistribution from '../components/BookingStatusDistribution.jsx';
import BookingTrendsChart from '../components/BookingTrendsChart.jsx';
import PendingApprovalsSummary from '../components/PendingApprovalsSummary.jsx';

const SECTION_STYLE = {
  backgroundColor: 'var(--admin-color-surface)',
  borderColor: 'var(--admin-color-border)',
  boxShadow: 'var(--admin-shadow-sm)',
};

function AdminOverviewPage() {
  return (
    <AdminPageContainer>
      <AdminPageTitle
        title="Overview"
        subtitle="Monitor and manage your AutoCare platform."
      />

      <div className="space-y-6">
        {/* KPI Cards Section */}
        <section
          aria-labelledby="overview-kpi-heading"
          className="rounded-xl border p-5 sm:p-6"
          style={SECTION_STYLE}
        >
          <h2
            id="overview-kpi-heading"
            className="text-base font-semibold"
            style={{ color: 'var(--admin-color-text-primary)' }}
          >
            Key Metrics
          </h2>
          <div
            className="mt-4 min-h-24 rounded-lg border border-dashed p-4"
            style={{ borderColor: 'var(--admin-color-border)' }}
          />
        </section>

        {/* Analytics Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <BookingTrendsChart />
          <BookingStatusDistribution />
        </div>

        {/* Pending Approvals Summary */}
        <PendingApprovalsSummary />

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
