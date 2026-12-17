import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Star,
  MapPin,
  Phone,
  Clock,
  Check,
  CalendarPlus,
  AlertCircle,
  RefreshCw,
  Package,
} from 'lucide-react';
import {
  getServiceDetail,
  formatDuration,
  formatPrice,
} from '../services/serviceDetailService.js';

export default function ServiceDetailsPage({ serviceId, onBack, onBookPackage }) {
  const prefersReduced = useReducedMotion();
  const [detail, setDetail] = useState(null);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDetail = useCallback(async () => {
    if (!serviceId) {
      setError('Select a service center from Find Services first.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await getServiceDetail(serviceId);
      setDetail(data);
      setSelectedId(data.selectedPackage?._id || data.packages?.[0]?._id || '');
    } catch (err) {
      setError(err.message || 'Unable to load service details.');
    } finally {
      setLoading(false);
    }
  }, [serviceId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const center = detail?.center;
  const packages = detail?.packages || [];
  const reviews = detail?.reviews || [];
  const activePackage = packages.find((p) => p._id === selectedId) || packages[0] || null;

  return (
    <motion.section
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Customer Dashboard / Find Services / {center?.name || 'Service Details'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight">
            {center?.name || 'Service & Package Details'}
          </h1>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-[#10233F] hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Discovery
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="space-y-4 animate-pulse">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 h-36" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 h-52" />
            <div className="bg-white rounded-2xl border border-slate-200 p-6 h-52" />
          </div>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-white rounded-2xl border border-rose-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-[#10233F]">Service details unavailable</h2>
              <p className="text-sm text-slate-600">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={serviceId ? loadDetail : onBack}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-[#10233F] hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {serviceId ? 'Retry' : 'Browse Centers'}
          </button>
        </div>
      )}

      {/* Content */}
      {!loading && !error && center && (
        <div className="space-y-6">
          {/* Center Info Banner */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                  {Number(center.rating || 4.5).toFixed(1)} ({center.reviewCount || 0} reviews)
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    center.isAvailable !== false
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {center.isAvailable !== false ? 'Accepting Bookings' : 'Limited Availability'}
                </span>
              </div>
              <p className="text-sm text-slate-600 max-w-2xl">
                {center.description || 'Verified AutoCare partner providing transparent pricing and certified technicians.'}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                {center.address && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#1769D2]" aria-hidden="true" />
                    {[center.address.street, center.address.city, center.address.state]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                )}
                {center.contact?.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#1769D2]" aria-hidden="true" />
                    {center.contact.phone}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onBookPackage?.({ center, pkg: activePackage })}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1769D2] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#1357b0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769D2] shrink-0"
            >
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              Book Appointment
            </button>
          </div>

          {/* Packages List */}
          {packages.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-[#1769D2]">
                <Package className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="text-base font-semibold text-[#10233F]">No packages listed yet</h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                You can still continue to request a standard booking with {center.name}.
              </p>
              <button
                type="button"
                onClick={() => onBookPackage?.({ center, pkg: null })}
                className="rounded-xl bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1357b0]"
              >
                Continue to Booking
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {packages.map((pkg) => {
                const isSelected = activePackage?._id === pkg._id;
                return (
                  <div
                    key={pkg._id}
                    onClick={() => setSelectedId(pkg._id)}
                    className={`cursor-pointer rounded-2xl bg-white p-5 border transition-all flex flex-col justify-between gap-4 ${
                      isSelected
                        ? 'border-[#1769D2] ring-2 ring-[#1769D2]/20 shadow-md'
                        : 'border-slate-200 hover:border-slate-300 shadow-sm'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
                            {pkg.category || 'Service Package'}
                          </span>
                          <h2 className="text-lg font-bold text-[#10233F]">{pkg.name}</h2>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xl font-bold text-[#10233F]">
                            {formatPrice(pkg.priceEstimate)}
                          </p>
                          <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {formatDuration(pkg.durationMinutes)}
                          </p>
                        </div>
                      </div>

                      {pkg.description && (
                        <p className="text-sm text-slate-600">{pkg.description}</p>
                      )}

                      {Array.isArray(pkg.inclusions) && pkg.inclusions.length > 0 && (
                        <ul className="space-y-1.5 pt-1">
                          {pkg.inclusions.map((item, idx) => (
                            <li key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                              <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-500">
                        {(pkg.availableSlots || []).length} daily slot windows
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onBookPackage?.({ center, pkg });
                        }}
                        className="rounded-xl bg-[#10233F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1769D2] transition-colors"
                      >
                        Book This Package
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Verified Customer Reviews */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-[#10233F]">
              Customer Reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500">No published reviews for this center yet.</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div key={rev._id} className="rounded-xl bg-slate-50 p-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Number(rev.rating || 0) }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <span className="text-xs text-slate-400">
                        {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : ''}
                      </span>
                    </div>
                    <p className="text-sm text-[#10233F]">{rev.comment || 'Verified service visit.'}</p>
                    {rev.officialResponse && (
                      <p className="text-xs text-[#1769D2] bg-blue-50 rounded-lg px-3 py-1.5 mt-1">
                        <span className="font-semibold">Center Response: </span>
                        {rev.officialResponse}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </motion.section>
  );
}
