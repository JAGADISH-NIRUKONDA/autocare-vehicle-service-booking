import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  CalendarPlus,
  Car,
  Search,
  Activity,
  Bell,
  Calendar,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { listVehicles, getVehicleReminders } from '../services/vehicleService.js';
import { listBookings } from '../services/bookingService.js';
import {
  getCustomerProfile,
  listNotifications,
  computeCustomerOverviewStats,
} from '../services/customerPortalService.js';
import { formatPrice } from '../services/serviceDetailService.js';
import { listActiveOffers } from '../services/offerService.js';
import { listFavorites } from '../services/discoveryService.js';

export default function OverviewPage({ onNavigate }) {
  const prefersReduced = useReducedMotion();
  const [profile, setProfile] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [offers, setOffers] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [favoriteCenters, setFavoriteCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [prof, vehs, bks, notifs, offerList, reminderList, favData] = await Promise.all([
        getCustomerProfile(),
        listVehicles(),
        listBookings('all'),
        listNotifications(),
        listActiveOffers().catch(() => []),
        getVehicleReminders().catch(() => []),
        listFavorites().catch(() => ({ centers: [] })),
      ]);
      setProfile(prof);
      setVehicles(vehs);
      setBookings(bks);
      setNotifications(notifs);
      setOffers(offerList);
      setReminders(reminderList);
      setFavoriteCenters(favData.centers || []);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const nextAppointment =
    bookings.find((b) => ['pending', 'confirmed', 'in_progress'].includes(b.status)) || null;
  const overviewStats = computeCustomerOverviewStats({ bookings, vehicles });

  return (
    <motion.section
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      {/* Welcome Hero */}
      <div className="rounded-2xl bg-gradient-to-r from-[#10233F] to-[#1769D2] text-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-blue-200 font-semibold">
            AutoCare Customer Portal
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back{profile?.fullName ? `, ${profile.fullName}` : ''}
          </h1>
          <p className="mt-1 text-sm text-blue-100">
            Manage your garage, book certified service centers, and track repairs in real time.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('book', '/customer/book')}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#10233F] hover:bg-blue-50 shrink-0"
        >
          <CalendarPlus className="h-4 w-4 text-[#1769D2]" aria-hidden="true" />
          Book a Service
        </button>
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 animate-pulse">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 h-36" />
          <div className="bg-white rounded-2xl border border-slate-200 p-6 h-36" />
          <div className="bg-white rounded-2xl border border-slate-200 p-6 h-36" />
        </div>
      )}

      {!loading && error && (
        <div className="bg-white rounded-2xl border border-rose-200 p-6 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <p className="text-sm text-slate-600">{error}</p>
          </div>
          <button
            type="button"
            onClick={loadOverview}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-medium text-[#10233F]"
          >
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Quick KPI Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Upcoming Bookings</p>
              <p className="mt-1 text-2xl font-bold text-[#1769D2]">{overviewStats.upcomingCount}</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Completed Services</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">{overviewStats.completedCount}</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Garage Vehicles</p>
              <p className="mt-1 text-2xl font-bold text-[#10233F]">{overviewStats.vehicleCount}</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Total Service Spend</p>
              <p className="mt-1 text-2xl font-bold text-[#10233F]">{formatPrice(overviewStats.totalSpent)}</p>
            </div>
          </div>

          {/* Summary Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Next Appointment */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#1769D2]" aria-hidden="true" />
                  Next Appointment
                </p>
                {nextAppointment ? (
                  <div className="mt-2 space-y-1">
                    <h2 className="text-base font-bold text-[#10233F]">
                      {nextAppointment.serviceName}
                    </h2>
                    <p className="text-xs text-slate-600">
                      {nextAppointment.scheduledDate} at {nextAppointment.timeSlot}
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">No upcoming appointment scheduled.</p>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  nextAppointment
                    ? onNavigate('track', `/customer/track/${nextAppointment._id}`, {
                        bookingId: nextAppointment._id,
                      })
                    : onNavigate('services', '/customer/services')
                }
                className="text-left text-xs font-semibold text-[#1769D2] hover:underline"
              >
                {nextAppointment ? 'Track Service →' : 'Browse Service Centers →'}
              </button>
            </div>

            {/* Garage Summary */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1.5">
                  <Car className="h-3.5 w-3.5 text-[#1769D2]" aria-hidden="true" />
                  My Garage
                </p>
                <p className="mt-2 text-2xl font-bold text-[#10233F]">
                  {vehicles.length} {vehicles.length === 1 ? 'Vehicle' : 'Vehicles'}
                </p>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {vehicles[0]
                    ? `Primary: ${vehicles[0].year} ${vehicles[0].make} ${vehicles[0].model}`
                    : 'Add your first vehicle'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('vehicles', '/customer/vehicles')}
                className="text-left text-xs font-semibold text-[#1769D2] hover:underline"
              >
                Manage Vehicles →
              </button>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Quick Actions
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('services', '/customer/services')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1769D2] hover:bg-blue-100"
                >
                  <Search className="h-3.5 w-3.5" /> Find Services
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('track', '/customer/track')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-[#10233F] hover:bg-slate-200"
                >
                  <Activity className="h-3.5 w-3.5" /> Track Repair
                </button>
              </div>
            </div>
          </div>

          {/* Maintenance Reminders */}
          {reminders.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Maintenance Reminder ({reminders[0].urgency === 'overdue' ? 'Overdue' : 'Due Soon'})
                </p>
                <p className="text-sm font-semibold text-[#10233F]">
                  {reminders[0].vehicleLabel} ({reminders[0].registrationNumber}) — Service due {reminders[0].nextServiceDueDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('book', '/customer/book')}
                className="rounded-xl bg-[#10233F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1769D2]"
              >
                Schedule Service
              </button>
            </div>
          )}

          {/* Active Offers Banner */}
          {offers.length > 0 && (
            <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1769D2]">
                  Active Promo Offer
                </p>
                <p className="text-sm font-semibold text-[#10233F]">
                  {offers[0].title} — Use code{' '}
                  <span className="font-mono text-[#1769D2]">{offers[0].promoCode}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('book', '/customer/book')}
                className="rounded-xl bg-[#1769D2] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1357b0]"
              >
                Book With Offer
              </button>
            </div>
          )}

          {/* Favorite Centers Quick-Book */}
          {favoriteCenters.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-[#10233F]">Saved Favorite Service Centers</h2>
              <div className="flex flex-wrap gap-2.5">
                {favoriteCenters.map((center) => (
                  <button
                    key={center._id}
                    type="button"
                    onClick={() =>
                      onNavigate('service-detail', `/customer/services/${center._id}`, {
                        serviceId: center._id,
                      })
                    }
                    className="rounded-xl border border-slate-200 bg-[#F4F8FD] px-3.5 py-2 text-xs font-semibold text-[#10233F] hover:border-[#1769D2] hover:text-[#1769D2]"
                  >
                    {center.name} {center.address?.city ? `• ${center.address.city}` : ''}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Notifications & Recent Activity */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-[#10233F] inline-flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#1769D2]" aria-hidden="true" />
              Booking &amp; Status Notifications
            </h2>

            {notifications.length === 0 ? (
              <p className="text-sm text-slate-500">
                Notifications will appear here when your bookings are confirmed or updated.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {notifications.slice(0, 6).map((item) => (
                  <li key={item.id} className="py-3 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#10233F] capitalize">{item.title}</p>
                      <p className="text-xs text-slate-600">{item.message}</p>
                    </div>
                    <span className="text-xs text-slate-400 shrink-0">
                      {item.timestamp ? new Date(item.timestamp).toLocaleDateString() : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </motion.section>
  );
}
