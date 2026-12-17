import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck,
  MapPin,
  Star,
} from 'lucide-react';
import AdminEmptyState from './AdminEmptyState.jsx';
import AdminLoadingState from './AdminLoadingState.jsx';
import '../styles/admin-tokens.css';

// Temporary demo data used only when no live API data is provided.
const DEMO_CENTERS = [
  {
    id: 'demo-1',
    name: 'Apex Auto Spa & Service',
    location: 'Downtown, Bengaluru',
    completedBookings: 342,
    rating: 4.9,
  },
  {
    id: 'demo-2',
    name: 'MetroCare Car Wash',
    location: 'Indiranagar, Bengaluru',
    completedBookings: 298,
    rating: 4.8,
  },
  {
    id: 'demo-3',
    name: 'PrimeWheels Garage',
    location: 'Koramangala, Bengaluru',
    completedBookings: 265,
    rating: 4.7,
  },
  {
    id: 'demo-4',
    name: 'ShineDrive Detailing',
    location: 'Whitefield, Bengaluru',
    completedBookings: 221,
    rating: 4.8,
  },
  {
    id: 'demo-5',
    name: 'QuickFix Express Care',
    location: 'HSR Layout, Bengaluru',
    completedBookings: 194,
    rating: 4.6,
  },
];

function TopPerformingCenters({
  data,
  centers,
  loading = false,
  error = '',
  title = 'Top Performing Service Centers',
  viewAllHref = '/admin/service-centers',
  className = '',
}) {
  const [sortBy, setSortBy] = useState('bookings');
  const shouldReduceMotion = useReducedMotion();
  const providedData = data ?? centers;
  const isDemo = !providedData;
  const source = providedData || DEMO_CENTERS;

  const rankedCenters = useMemo(() => {
    const sorted = [...source].sort((a, b) => {
      if (sortBy === 'rating') {
        return (b.rating || 0) - (a.rating || 0);
      }
      return (b.completedBookings || 0) - (a.completedBookings || 0);
    });
    return sorted.slice(0, 5);
  }, [source, sortBy]);

  const maxBookings = useMemo(() => {
    if (!rankedCenters.length) return 1;
    return Math.max(...rankedCenters.map((c) => c.completedBookings || 0), 1);
  }, [rankedCenters]);

  return (
    <section
      aria-labelledby="top-centers-heading"
      className={`admin-theme rounded-xl border p-5 sm:p-6 ${className}`.trim()}
      style={{
        backgroundColor: 'var(--admin-color-surface)',
        borderColor: 'var(--admin-color-border)',
        boxShadow: 'var(--admin-shadow-sm)',
      }}
    >
      {/* Header & Controls */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h2
            id="top-centers-heading"
            className="text-base font-semibold"
            style={{ color: 'var(--admin-color-text-primary)' }}
          >
            {title}
          </h2>
          {isDemo && (
            <span
              className="rounded-full px-2 py-0.5 text-[11px] font-medium"
              style={{
                backgroundColor: 'var(--admin-color-bg)',
                color: 'var(--admin-color-text-secondary)',
              }}
            >
              Demo data
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Sort service centers"
            className="inline-flex rounded-lg border p-0.5"
            style={{
              borderColor: 'var(--admin-color-border)',
              backgroundColor: 'var(--admin-color-bg)',
            }}
          >
            <button
              type="button"
              onClick={() => setSortBy('bookings')}
              aria-pressed={sortBy === 'bookings'}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                sortBy === 'bookings' ? 'text-white shadow-xs' : 'hover:text-slate-900'
              }`}
              style={
                sortBy === 'bookings'
                  ? { backgroundColor: 'var(--admin-color-blue)' }
                  : { color: 'var(--admin-color-text-secondary)' }
              }
            >
              Bookings
            </button>
            <button
              type="button"
              onClick={() => setSortBy('rating')}
              aria-pressed={sortBy === 'rating'}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                sortBy === 'rating' ? 'text-white shadow-xs' : 'hover:text-slate-900'
              }`}
              style={
                sortBy === 'rating'
                  ? { backgroundColor: 'var(--admin-color-blue)' }
                  : { color: 'var(--admin-color-text-secondary)' }
              }
            >
              Rating
            </button>
          </div>

          {viewAllHref && (
            <a
              href={viewAllHref}
              className="inline-flex items-center gap-1 rounded text-xs font-semibold transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              style={{ color: 'var(--admin-color-blue)' }}
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <AdminLoadingState label="Loading top service centers..." size="medium" />
      ) : error ? (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border p-4 text-sm"
          style={{
            backgroundColor: 'var(--admin-color-danger-bg)',
            borderColor: 'var(--admin-color-danger)',
            color: 'var(--admin-color-danger)',
          }}
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : !rankedCenters.length ? (
        <AdminEmptyState
          title="No service center data"
          description="Top performing service centers will appear here once bookings are completed."
        />
      ) : (
        <ol className="divide-y" style={{ borderColor: 'var(--admin-color-border)' }}>
          {rankedCenters.map((center, index) => {
            const rank = index + 1;
            const progressPercent = Math.round(
              ((center.completedBookings || 0) / maxBookings) * 100
            );

            return (
              <motion.li
                key={center.id || center.name}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15, delay: index * 0.04 }}
                className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                style={{ borderColor: 'var(--admin-color-border)' }}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                    style={{
                      backgroundColor:
                        rank === 1
                          ? 'var(--admin-color-navy)'
                          : 'var(--admin-color-bg)',
                      color:
                        rank === 1
                          ? 'var(--admin-color-text-inverse)'
                          : 'var(--admin-color-text-primary)',
                    }}
                    aria-label={`Rank ${rank}`}
                  >
                    {rank}
                  </span>

                  <div className="min-w-0">
                    <p
                      className="truncate text-sm font-semibold"
                      style={{ color: 'var(--admin-color-text-primary)' }}
                    >
                      {center.name}
                    </p>
                    {center.location && (
                      <p
                        className="mt-0.5 flex items-center gap-1 truncate text-xs"
                        style={{ color: 'var(--admin-color-text-secondary)' }}
                      >
                        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{center.location}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 sm:shrink-0">
                  <div className="flex items-center gap-1.5 text-xs">
                    <CalendarCheck
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: 'var(--admin-color-blue)' }}
                      aria-hidden="true"
                    />
                    <span
                      className="font-semibold"
                      style={{ color: 'var(--admin-color-text-primary)' }}
                    >
                      {center.completedBookings ?? 0}
                    </span>
                    <span style={{ color: 'var(--admin-color-text-secondary)' }}>
                      bookings
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-xs">
                    <Star
                      className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400"
                      aria-hidden="true"
                    />
                    <span
                      className="font-semibold"
                      style={{ color: 'var(--admin-color-text-primary)' }}
                    >
                      {center.rating ?? '—'}
                    </span>
                  </div>

                  <div
                    className="h-1.5 w-20 overflow-hidden rounded-full"
                    style={{ backgroundColor: 'var(--admin-color-bg)' }}
                    aria-label={`Performance ${progressPercent}%`}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${progressPercent}%`,
                        backgroundColor: 'var(--admin-color-blue)',
                      }}
                    />
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

export default TopPerformingCenters;
