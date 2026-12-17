import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Calendar,
  Clock,
  AlertCircle,
  RefreshCw,
  ClipboardList,
  X,
  Activity,
  CalendarClock,
  Ban,
  Search,
} from 'lucide-react';
import {
  BOOKING_TABS,
  canCancelBooking,
  canRescheduleBooking,
  cancelBooking,
  filterBookings,
  listBookings,
  rescheduleBooking,
} from '../services/bookingService.js';
import { DEFAULT_TIME_SLOTS, getTodayIsoDate } from '../services/bookingWizardHelpers.js';
import { getCenterSlots } from '../services/discoveryService.js';
import { formatPrice } from '../services/serviceDetailService.js';

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-blue-50 text-[#1769D2] border-blue-200',
  in_progress: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};

const formatStatusLabel = (status) =>
  String(status || 'pending')
    .replace('_', ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

export default function MyBookingsPage({ onBookNew, onTrackBooking, onRebook }) {
  const prefersReduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('all');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({
    scheduledDate: getTodayIsoDate(),
    timeSlot: DEFAULT_TIME_SLOTS[0],
  });
  const [rescheduleSlots, setRescheduleSlots] = useState(null);
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    const centerId = rescheduleTarget?.centerId?._id || rescheduleTarget?.centerId;
    if (!centerId || !rescheduleForm.scheduledDate) return undefined;
    let active = true;
    getCenterSlots(centerId, rescheduleForm.scheduledDate, rescheduleTarget?.packageId)
      .then((slots) => {
        if (active) setRescheduleSlots(slots);
      })
      .catch(() => {
        if (active) setRescheduleSlots(null);
      });
    return () => {
      active = false;
    };
  }, [rescheduleTarget, rescheduleForm.scheduledDate]);

  useEffect(() => {
    if (!selectedBooking && !rescheduleTarget) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (rescheduleTarget) {
          setRescheduleTarget(null);
          setRescheduleSlots(null);
        } else {
          setSelectedBooking(null);
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedBooking, rescheduleTarget]);

  const fetchBookings = useCallback(async (tab) => {
    setLoading(true);
    setError('');
    try {
      const items = await listBookings(tab);
      setBookings(items);
    } catch (err) {
      setError(err.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listBookings(activeTab)
      .then((items) => {
        if (active) {
          setBookings(items);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load bookings.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeTab]);

  const handleCancel = async (booking) => {
    if (!window.confirm(`Cancel booking for ${booking.serviceName}?`)) return;
    setBusyId(booking._id);
    setActionError('');
    try {
      const updated = await cancelBooking(booking._id);
      setBookings((prev) => prev.map((b) => (b._id === updated._id ? { ...b, ...updated } : b)));
      if (selectedBooking?._id === updated._id) {
        setSelectedBooking((prev) => ({ ...prev, ...updated }));
      }
    } catch (err) {
      setActionError(err.message || 'Could not cancel booking.');
    } finally {
      setBusyId('');
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    setBusyId(rescheduleTarget._id);
    setActionError('');
    try {
      const updated = await rescheduleBooking(rescheduleTarget._id, rescheduleForm);
      setBookings((prev) => prev.map((b) => (b._id === updated._id ? { ...b, ...updated } : b)));
      if (selectedBooking?._id === updated._id) {
        setSelectedBooking((prev) => ({ ...prev, ...updated }));
      }
      setRescheduleTarget(null);
    } catch (err) {
      setActionError(err.message || 'Could not reschedule booking.');
    } finally {
      setBusyId('');
    }
  };

  const visibleBookings = filterBookings(bookings, {
    search: searchQuery,
    vehicleId: vehicleFilter,
  });

  const vehicleOptions = Array.from(
    new Map(
      bookings
        .filter((b) => b.vehicleId?._id)
        .map((b) => [
          b.vehicleId._id,
          `${b.vehicleId.year || ''} ${b.vehicleId.make || ''} ${b.vehicleId.model || ''}`.trim(),
        ])
    ).entries()
  );

  return (
    <motion.section
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">Customer Dashboard / Appointments</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight">
            My Bookings
          </h1>
        </div>
        <button
          type="button"
          onClick={onBookNew}
          className="rounded-xl bg-[#1769D2] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1357b0]"
        >
          Book Appointment
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Booking status filter">
        {BOOKING_TABS.map((tab) => {
          const active = tab.key === activeTab;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                active
                  ? 'bg-[#10233F] text-white border-[#10233F]'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search & Vehicle Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by service, center, vehicle, or promo..."
            aria-label="Search bookings"
            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        {vehicleOptions.length > 0 && (
          <select
            value={vehicleFilter}
            onChange={(e) => setVehicleFilter(e.target.value)}
            aria-label="Filter by vehicle"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="all">All Vehicles</option>
            {vehicleOptions.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        )}
      </div>

      {actionError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 flex justify-between items-center">
          <span>{actionError}</span>
          <button type="button" onClick={() => setActionError('')} aria-label="Dismiss error">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse h-28" />
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-white rounded-2xl border border-rose-200 p-6 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-[#10233F]">Unable to load bookings</h2>
              <p className="text-sm text-slate-600">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => fetchBookings(activeTab)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-[#10233F]"
          >
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && visibleBookings.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-[#1769D2]">
            <ClipboardList className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-[#10233F]">No bookings found</h2>
          <p className="text-sm text-slate-600">
            {activeTab === 'all' && !searchQuery && vehicleFilter === 'all'
              ? 'Schedule your first car wash or vehicle maintenance appointment.'
              : 'No bookings match the selected filters.'}
          </p>
          <button
            type="button"
            onClick={onBookNew}
            className="rounded-xl bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1357b0]"
          >
            Book Now
          </button>
        </div>
      )}

      {/* Booking Cards */}
      {!loading && !error && visibleBookings.length > 0 && (
        <div className="space-y-4">
          {visibleBookings.map((booking) => {
            const badgeStyle = STATUS_STYLES[booking.status] || STATUS_STYLES.pending;
            const vehicleLabel = booking.vehicleId?.make
              ? `${booking.vehicleId.year} ${booking.vehicleId.make} ${booking.vehicleId.model}`
              : 'Registered Vehicle';
            const centerName = booking.centerId?.name || 'AutoCare Service Center';
            const busy = busyId === booking._id;

            return (
              <article
                key={booking._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeStyle}`}>
                      {formatStatusLabel(booking.status)}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {formatPrice(booking.priceEstimate)}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-[#10233F]">{booking.serviceName}</h2>
                  <p className="text-sm text-slate-600">
                    {centerName} • {vehicleLabel}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#1769D2]" aria-hidden="true" />
                      {booking.scheduledDate}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#1769D2]" aria-hidden="true" />
                      {booking.timeSlot}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedBooking(booking)}
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-[#10233F] hover:bg-slate-50"
                  >
                    Details
                  </button>
                  {booking.status !== 'cancelled' && (
                    <button
                      type="button"
                      onClick={() => onTrackBooking?.(booking)}
                      className="inline-flex items-center gap-1 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-semibold text-[#1769D2] hover:bg-blue-100"
                    >
                      <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                      Track
                    </button>
                  )}
                  {(booking.status === 'completed' || booking.status === 'cancelled') && onRebook && (
                    <button
                      type="button"
                      onClick={() => onRebook(booking)}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Rebook
                    </button>
                  )}
                  {canRescheduleBooking(booking.status) && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setRescheduleTarget(booking);
                        setRescheduleForm({
                          scheduledDate: booking.scheduledDate,
                          timeSlot: booking.timeSlot,
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-[#10233F] hover:bg-slate-200 disabled:opacity-50"
                    >
                      <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                      Reschedule
                    </button>
                  )}
                  {canCancelBooking(booking.status) && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleCancel(booking)}
                      className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 disabled:opacity-50"
                    >
                      <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                      Cancel
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Detail Drawer */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#10233F]/40"
          role="dialog"
          aria-modal="true"
          aria-label="Booking details"
        >
          <div className="w-full max-w-md bg-white h-full shadow-2xl p-6 overflow-y-auto space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-[#10233F]">Booking Details</h2>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="divide-y divide-slate-100 text-sm">
              <div className="py-3 flex justify-between">
                <dt className="text-slate-500">Status</dt>
                <dd className="font-semibold text-[#10233F]">{formatStatusLabel(selectedBooking.status)}</dd>
              </div>
              <div className="py-3 flex justify-between">
                <dt className="text-slate-500">Service</dt>
                <dd className="font-semibold text-[#10233F]">{selectedBooking.serviceName}</dd>
              </div>
              <div className="py-3 flex justify-between">
                <dt className="text-slate-500">Service Center</dt>
                <dd className="font-semibold text-[#10233F]">
                  {selectedBooking.centerId?.name || 'AutoCare Partner'}
                </dd>
              </div>
              <div className="py-3 flex justify-between">
                <dt className="text-slate-500">Handoff Mode</dt>
                <dd className="font-semibold text-[#10233F] text-right">
                  {selectedBooking.serviceMode === 'pickup_dropoff'
                    ? `Pickup (${selectedBooking.pickupAddress?.line1 || ''})`
                    : 'Self Drop-Off'}
                </dd>
              </div>
              {selectedBooking.assignedMechanic?.name && (
                <div className="py-3 flex justify-between">
                  <dt className="text-slate-500">Mechanic</dt>
                  <dd className="font-semibold text-[#10233F]">
                    {selectedBooking.assignedMechanic.name}
                  </dd>
                </div>
              )}
              {selectedBooking.promoCode && (
                <div className="py-3 flex justify-between text-emerald-700">
                  <dt>Promo ({selectedBooking.promoCode})</dt>
                  <dd className="font-semibold">
                    -{formatPrice(selectedBooking.discountAmount || 0)}
                  </dd>
                </div>
              )}
              <div className="py-3 flex justify-between">
                <dt className="text-slate-500">Schedule</dt>
                <dd className="font-semibold text-[#10233F]">
                  {selectedBooking.scheduledDate} at {selectedBooking.timeSlot}
                </dd>
              </div>
              <div className="py-3 flex justify-between">
                <dt className="text-slate-500">Payment State</dt>
                <dd className="font-semibold text-[#10233F] capitalize">{selectedBooking.paymentState || 'unpaid'}</dd>
              </div>
              <div className="py-3 flex justify-between">
                <dt className="text-slate-500">Estimated Total</dt>
                <dd className="font-semibold text-[#1769D2]">{formatPrice(selectedBooking.priceEstimate)}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10233F]/50"
          role="dialog"
          aria-modal="true"
          aria-label="Reschedule booking"
        >
          <form
            onSubmit={handleRescheduleSubmit}
            className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl space-y-4"
          >
            <h2 className="text-lg font-bold text-[#10233F]">Reschedule Appointment</h2>
            <div>
              <label htmlFor="rs-date" className="block text-sm font-medium text-[#10233F] mb-1">
                New Date
              </label>
              <input
                id="rs-date"
                type="date"
                min={getTodayIsoDate()}
                value={rescheduleForm.scheduledDate}
                onChange={(e) => setRescheduleForm((p) => ({ ...p, scheduledDate: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="rs-slot" className="block text-sm font-medium text-[#10233F] mb-1">
                New Time Slot
              </label>
              <select
                id="rs-slot"
                value={rescheduleForm.timeSlot}
                onChange={(e) => setRescheduleForm((p) => ({ ...p, timeSlot: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {(rescheduleSlots || DEFAULT_TIME_SLOTS.map((t) => ({ time: t, available: true }))).map(
                  ({ time, available }) => (
                    <option key={time} value={time} disabled={!available}>
                      {time} {!available ? '(Booked)' : ''}
                    </option>
                  )
                )}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === rescheduleTarget._id}
                className="rounded-xl bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1357b0]"
              >
                Save Schedule
              </button>
            </div>
          </form>
        </div>
      )}
    </motion.section>
  );
}
