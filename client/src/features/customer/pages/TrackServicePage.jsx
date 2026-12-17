import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  Wrench,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  CalendarPlus,
  Phone,
  Car,
} from 'lucide-react';
import { listBookings } from '../services/bookingService.js';
import {
  TRACKING_STAGES,
  getBookingById,
  getTrackingProgress,
  shouldAutoPoll,
  sortStatusTimeline,
} from '../services/trackingHelpers.js';

export default function TrackServicePage({ initialBookingId = '', onBookNew }) {
  const prefersReduced = useReducedMotion();
  const [bookings, setBookings] = useState([]);
  const [selectedId, setSelectedId] = useState(initialBookingId);
  const [activeBooking, setActiveBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [error, setError] = useState('');

  const loadTracking = useCallback(
    async (targetId, silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError('');
      try {
        const list = await listBookings('all');
        setBookings(list);
        const idToLoad = targetId || list[0]?._id || '';
        setSelectedId(idToLoad);
        if (idToLoad) {
          const detail = await getBookingById(idToLoad);
          setActiveBooking(detail);
        } else {
          setActiveBooking(null);
        }
      } catch (err) {
        setError(err.message || 'Unable to load service tracking.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    loadTracking(initialBookingId);
  }, [initialBookingId, loadTracking]);

  useEffect(() => {
    if (!autoRefresh || !selectedId || !shouldAutoPoll(activeBooking?.status)) return undefined;
    const timer = setInterval(() => {
      getBookingById(selectedId)
        .then((detail) => setActiveBooking(detail))
        .catch(() => {});
    }, 15000);
    return () => clearInterval(timer);
  }, [autoRefresh, selectedId, activeBooking?.status]);

  const handleSelectBooking = async (id) => {
    setSelectedId(id);
    setRefreshing(true);
    setError('');
    try {
      const detail = await getBookingById(id);
      setActiveBooking(detail);
    } catch (err) {
      setError(err.message || 'Failed to load booking timeline.');
    } finally {
      setRefreshing(false);
    }
  };

  const progress = getTrackingProgress(activeBooking?.status);
  const timeline = sortStatusTimeline(activeBooking);
  const latestEvent = timeline[timeline.length - 1] || null;

  return (
    <motion.section
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">Customer Dashboard / Live Updates</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight">
            Track Service
          </h1>
        </div>

        {activeBooking && (
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#10233F] bg-white border border-slate-200 rounded-xl px-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-[#1769D2]"
              />
              Live updates (15s)
            </label>
            <button
              type="button"
              disabled={refreshing}
              onClick={() => handleSelectBooking(selectedId)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#10233F] hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
              Refresh Status
            </button>
          </div>
        )}
      </div>

      {loading && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse space-y-4">
          <div className="h-5 w-52 bg-slate-200 rounded" />
          <div className="h-3 w-full bg-slate-100 rounded-full" />
          <div className="h-32 w-full bg-slate-100 rounded-xl" />
        </div>
      )}

      {!loading && error && (
        <div className="bg-white rounded-2xl border border-rose-200 p-6 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-[#10233F]">Tracking unavailable</h2>
              <p className="text-sm text-slate-600">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => loadTracking(selectedId)}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-[#10233F]"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && bookings.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-[#1769D2]">
            <Activity className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-[#10233F]">No active services to track</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Book an appointment to follow mechanic progress and real-time service milestones here.
          </p>
          <button
            type="button"
            onClick={onBookNew}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1357b0]"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            Book Appointment
          </button>
        </div>
      )}

      {!loading && !error && activeBooking && (
        <div className="space-y-6">
          {/* Booking Switcher */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label htmlFor="track-select" className="text-sm font-medium text-[#10233F]">
              Tracking Appointment:
            </label>
            <select
              id="track-select"
              value={selectedId}
              onChange={(e) => handleSelectBooking(e.target.value)}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white min-w-[260px]"
            >
              {bookings.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.serviceName} — {b.scheduledDate} ({b.status})
                </option>
              ))}
            </select>
          </div>

          {/* Summary & Progress */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#F4F8FD] p-4">
                <p className="text-xs font-medium text-slate-500">Current Status</p>
                <p className="mt-1 text-lg font-bold text-[#1769D2] capitalize">
                  {String(activeBooking.status || '').replace('_', ' ')}
                </p>
              </div>
              <div className="rounded-xl bg-[#F4F8FD] p-4">
                <p className="text-xs font-medium text-slate-500 inline-flex items-center gap-1">
                  <Wrench className="h-3.5 w-3.5" aria-hidden="true" /> Assigned Mechanic
                </p>
                <p className="mt-1 text-lg font-bold text-[#10233F]">
                  {activeBooking.assignedMechanic?.name || 'Pending assignment'}
                </p>
              </div>
              <div className="rounded-xl bg-[#F4F8FD] p-4">
                <p className="text-xs font-medium text-slate-500">Latest Update</p>
                <p className="mt-1 text-sm font-semibold text-[#10233F]">
                  {latestEvent?.note || 'Awaiting service update'}
                </p>
              </div>
            </div>

            {!progress.cancelled && (
              <div className="space-y-3">
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-[#1769D2] rounded-full"
                    initial={false}
                    animate={{ width: `${progress.percent}%` }}
                    transition={{ duration: prefersReduced ? 0 : 0.3 }}
                  />
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {TRACKING_STAGES.map((stage, idx) => {
                    const reached = idx <= progress.stageIndex;
                    return (
                      <div key={stage.key} className="flex items-center gap-2">
                        <span
                          className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            reached ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          {reached ? <CheckCircle2 className="h-3.5 w-3.5" /> : idx + 1}
                        </span>
                        <span
                          className={`text-xs font-medium truncate ${
                            reached ? 'text-[#10233F]' : 'text-slate-400'
                          }`}
                        >
                          {stage.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeBooking.notes && (
              <div className="rounded-xl border border-slate-200 p-3.5 text-sm text-slate-600">
                <span className="font-semibold text-[#10233F]">Customer Notes: </span>
                {activeBooking.notes}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Car className="h-3.5 w-3.5 text-[#1769D2]" aria-hidden="true" />
                {activeBooking.vehicleId?.make
                  ? `${activeBooking.vehicleId.year} ${activeBooking.vehicleId.make} ${activeBooking.vehicleId.model} (${activeBooking.vehicleId.registrationNumber})`
                  : 'Registered Vehicle'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-[#1769D2]" aria-hidden="true" />
                {activeBooking.centerId?.name || 'AutoCare Center'}
                {activeBooking.centerId?.contact?.phone ? ` • ${activeBooking.centerId.contact.phone}` : ''}
              </span>
            </div>
          </div>

          {/* Chronological Timeline */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-[#10233F]">Status Timeline</h2>
            <ol className="relative border-l-2 border-blue-100 ml-3 space-y-5">
              {timeline.map((event, index) => (
                <li key={event._id || index} className="pl-6 relative">
                  <span className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-[#1769D2] ring-4 ring-blue-50" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#10233F] capitalize">
                      {String(event.status || '').replace('_', ' ')}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {event.timestamp ? new Date(event.timestamp).toLocaleString() : 'Recorded'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">{event.note || 'Status updated.'}</p>
                  {event.updatedBy && (
                    <p className="text-xs text-slate-400 mt-0.5 capitalize">
                      Updated by: {event.updatedBy}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </motion.section>
  );
}
