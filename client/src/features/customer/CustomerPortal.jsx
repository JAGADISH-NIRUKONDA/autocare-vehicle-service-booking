import { useState } from 'react';
import CustomerLayout from './layouts/CustomerLayout.jsx';
import MyVehiclesPage from './pages/MyVehiclesPage.jsx';
import FindServicesPage from './pages/FindServicesPage.jsx';

const resolveRouteFromPath = (pathname) => {
  if (pathname.startsWith('/customer/services')) return 'services';
  if (pathname.startsWith('/customer/book')) return 'book';
  if (pathname.startsWith('/customer/bookings')) return 'bookings';
  if (pathname.startsWith('/customer/track')) return 'track';
  if (pathname.startsWith('/customer/payments')) return 'payments';
  if (pathname.startsWith('/customer/profile')) return 'profile';
  if (pathname.startsWith('/customer/vehicles')) return 'vehicles';
  return 'vehicles';
};

export default function CustomerPortal() {
  const [activeKey, setActiveKey] = useState(() =>
    resolveRouteFromPath(typeof window !== 'undefined' ? window.location.pathname : '/customer/vehicles')
  );

  const navigate = (key, href) => {
    setActiveKey(key);
    if (typeof window !== 'undefined' && href && window.location.pathname !== href) {
      window.history.pushState({}, '', href);
    }
  };

  if (activeKey === 'services') {
    return (
      <CustomerLayout activeKey="services" onNavigate={navigate}>
        <FindServicesPage onSelectCenter={(c) => navigate('services', `/customer/services/${c._id}`)} />
      </CustomerLayout>
    );
  }

  return <MyVehiclesPage onNavigate={navigate} />;
}
