import { useEffect, useState } from 'react';
import CustomerLayout from './layouts/CustomerLayout.jsx';
import OverviewPage from './pages/OverviewPage.jsx';
import MyVehiclesPage from './pages/MyVehiclesPage.jsx';
import FindServicesPage from './pages/FindServicesPage.jsx';
import ServiceDetailsPage from './pages/ServiceDetailsPage.jsx';
import BookAppointmentPage from './pages/BookAppointmentPage.jsx';
import MyBookingsPage from './pages/MyBookingsPage.jsx';
import TrackServicePage from './pages/TrackServicePage.jsx';
import PaymentsAndReviewsPage from './pages/PaymentsAndReviewsPage.jsx';
import HelpSupportPage from './pages/HelpSupportPage.jsx';
import ProfileSettingsPage from './pages/ProfileSettingsPage.jsx';
import ReviewSection from './components/ReviewSection.jsx';

const parseLocation = (pathname) => {
  const detailMatch = pathname.match(/^\/customer\/services\/([^/]+)\/?$/);
  if (detailMatch) {
    return { key: 'service-detail', serviceId: decodeURIComponent(detailMatch[1]) };
  }
  const trackMatch = pathname.match(/^\/customer\/track\/([^/]+)\/?$/);
  if (trackMatch) {
    return { key: 'track', bookingId: decodeURIComponent(trackMatch[1]) };
  }
  if (pathname.startsWith('/customer/vehicles')) return { key: 'vehicles', serviceId: '' };
  if (pathname.startsWith('/customer/services')) return { key: 'services', serviceId: '' };
  if (pathname.startsWith('/customer/book')) return { key: 'book', serviceId: '' };
  if (pathname.startsWith('/customer/bookings')) return { key: 'bookings', serviceId: '' };
  if (pathname.startsWith('/customer/track')) return { key: 'track', serviceId: '' };
  if (pathname.startsWith('/customer/payments')) return { key: 'payments', serviceId: '' };
  if (pathname.startsWith('/customer/support')) return { key: 'support', serviceId: '' };
  if (pathname.startsWith('/customer/profile')) return { key: 'profile', serviceId: '' };
  return { key: 'overview', serviceId: '' };
};

export default function CustomerPortal() {
  const [route, setRoute] = useState(() =>
    parseLocation(typeof window !== 'undefined' ? window.location.pathname : '/customer')
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handlePopState = () => setRoute(parseLocation(window.location.pathname));
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (key, href, extra = {}) => {
    setRoute({
      key,
      serviceId: extra.serviceId || '',
      bookingId: extra.bookingId || extra.selectedBooking?._id || '',
      bookingDraft: extra.bookingDraft || null,
    });
    if (typeof window !== 'undefined' && href && window.location.pathname !== href) {
      window.history.pushState({}, '', href);
    }
  };

  if (route.key === 'vehicles') {
    return (
      <MyVehiclesPage
        onNavigate={navigate}
        onBookForVehicle={(vehicle) =>
          navigate('book', '/customer/book', {
            bookingDraft: { vehicleId: vehicle._id },
          })
        }
      />
    );
  }

  if (route.key === 'services') {
    return (
      <CustomerLayout activeKey="services" onNavigate={navigate}>
        <FindServicesPage
          onSelectCenter={(center) =>
            navigate('service-detail', `/customer/services/${center._id}`, {
              serviceId: center._id,
            })
          }
        />
      </CustomerLayout>
    );
  }

  if (route.key === 'service-detail') {
    return (
      <CustomerLayout activeKey="services" onNavigate={navigate}>
        <ServiceDetailsPage
          serviceId={route.serviceId}
          onBack={() => navigate('services', '/customer/services')}
          onBookPackage={({ center, pkg }) =>
            navigate('book', `/customer/book?centerId=${encodeURIComponent(center._id)}`, {
              bookingDraft: { center, pkg },
            })
          }
        />
      </CustomerLayout>
    );
  }

  if (route.key === 'book') {
    return (
      <CustomerLayout activeKey="book" onNavigate={navigate}>
        <BookAppointmentPage
          initialDraft={route.bookingDraft}
          onGoToVehicles={() => navigate('vehicles', '/customer/vehicles')}
        />
      </CustomerLayout>
    );
  }

  if (route.key === 'bookings') {
    return (
      <CustomerLayout activeKey="bookings" onNavigate={navigate}>
        <MyBookingsPage
          onBookNew={() => navigate('book', '/customer/book')}
          onRebook={(booking) =>
            navigate('book', '/customer/book', {
              bookingDraft: {
                vehicleId: booking.vehicleId?._id || booking.vehicleId || '',
                centerId: booking.centerId?._id || booking.centerId || '',
                packageId: booking.packageId || 'standard',
                serviceName: booking.serviceName,
                priceEstimate: booking.priceEstimate,
              },
            })
          }
          onTrackBooking={(booking) =>
            navigate('track', `/customer/track/${booking._id}`, {
              selectedBooking: booking,
            })
          }
        />
      </CustomerLayout>
    );
  }

  if (route.key === 'track') {
    return (
      <CustomerLayout activeKey="track" onNavigate={navigate}>
        <TrackServicePage
          initialBookingId={route.bookingId}
          onBookNew={() => navigate('book', '/customer/book')}
        />
      </CustomerLayout>
    );
  }

  if (route.key === 'payments') {
    return (
      <CustomerLayout activeKey="payments" onNavigate={navigate}>
        <PaymentsAndReviewsPage reviewSection={<ReviewSection />} />
      </CustomerLayout>
    );
  }

  if (route.key === 'support') {
    return (
      <CustomerLayout activeKey="support" onNavigate={navigate}>
        <HelpSupportPage />
      </CustomerLayout>
    );
  }

  if (route.key === 'profile') {
    return (
      <CustomerLayout activeKey="profile" onNavigate={navigate}>
        <ProfileSettingsPage />
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout activeKey="overview" onNavigate={navigate}>
      <OverviewPage onNavigate={navigate} />
    </CustomerLayout>
  );
}
