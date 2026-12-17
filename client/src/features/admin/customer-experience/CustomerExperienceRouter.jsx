import AdminLayout from '../layouts/AdminLayout.jsx';
import CustomerManagementPage from './pages/CustomerManagementPage.jsx';
import CustomerSupportPage from './pages/CustomerSupportPage.jsx';
import ComplaintsManagementPage from './pages/ComplaintsManagementPage.jsx';
import ReviewsManagementPage from './pages/ReviewsManagementPage.jsx';
import NotificationsDashboardPage from './pages/NotificationsDashboardPage.jsx';
import CampaignsDashboardPage from './pages/CampaignsDashboardPage.jsx';

const resolveSection = (pathname) => {
  if (pathname.startsWith('/admin/support-tickets')) return 'support-tickets';
  if (pathname.startsWith('/admin/complaints')) return 'complaints';
  if (pathname.startsWith('/admin/reviews')) return 'reviews';
  if (pathname.startsWith('/admin/notifications')) return 'notifications';
  if (pathname.startsWith('/admin/campaigns')) return 'campaigns';
  return 'customers';
};

export default function CustomerExperienceRouter() {
  const pathname =
    typeof window !== 'undefined' ? window.location.pathname : '/admin/customers';
  const section = resolveSection(pathname);

  const TITLE_MAP = {
    customers: 'Customer Management',
    'support-tickets': 'Customer Support',
    complaints: 'Complaints Management',
    reviews: 'Reviews Management',
    notifications: 'Notifications',
    campaigns: 'Notifications & Campaigns',
  };

  return (
    <AdminLayout
      currentPath={pathname}
      title={TITLE_MAP[section]}
      breadcrumbs={[{ label: 'Admin', href: '/admin' }, { label: TITLE_MAP[section] }]}
      adminName="Member 1"
      adminRole="CX & Engagement"
    >
      {section === 'support-tickets' ? (
        <CustomerSupportPage />
      ) : section === 'complaints' ? (
        <ComplaintsManagementPage />
      ) : section === 'reviews' ? (
        <ReviewsManagementPage />
      ) : section === 'notifications' ? (
        <NotificationsDashboardPage />
      ) : section === 'campaigns' ? (
        <CampaignsDashboardPage />
      ) : (
        <CustomerManagementPage />
      )}
    </AdminLayout>
  );
}
