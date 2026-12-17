import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import AdminEmptyState from './AdminEmptyState.jsx';
import AdminLoadingState from './AdminLoadingState.jsx';
import '../styles/admin-tokens.css';

// Temporary demo data used only when no live API data is provided.
const DEMO_STATUS_DISTRIBUTION = [
  { status: 'Pending', count: 18, color: '#B45309' },
  { status: 'Confirmed', count: 32, color: '#1769D2' },
  { status: 'In Progress', count: 14, color: '#0369A1' },
  { status: 'Completed', count: 86, color: '#15803D' },
  { status: 'Cancelled', count: 10, color: '#B91C1C' },
];

const DEFAULT_COLORS = ['#B45309', '#1769D2', '#0369A1', '#15803D', '#B91C1C'];

function BookingStatusDistribution({
  data,
  loading = false,
  error = '',
  title = 'Booking Status Distribution',
  className = '',
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const shouldReduceMotion = useReducedMotion();
  const isDemo = !data;
  const items = data || DEMO_STATUS_DISTRIBUTION;

  const chartData = useMemo(() => {
    const total = items.reduce((sum, item) => sum + (item.count || 0), 0);
    if (!total) return { total: 0, segments: [] };

    const radius = 64;
    const circumference = 2 * Math.PI * radius;
    let cumulativePercent = 0;

    const segments = items.map((item, index) => {
      const count = item.count || 0;
      const percent = (count / total) * 100;
      const dashLength = (percent / 100) * circumference;
      const dashOffset = -((cumulativePercent / 100) * circumference);
      cumulativePercent += percent;

      return {
        ...item,
        count,
        percent: Math.round(percent * 10) / 10,
        color: item.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length],
        dashArray: `${dashLength} ${circumference - dashLength}`,
        dashOffset,
      };
    });

    return { total, radius, circumference, segments };
  }, [items]);

  return (
    <section
      aria-labelledby="booking-status-heading"
      className={`admin-theme rounded-xl border p-5 sm:p-6 ${className}`.trim()}
      style={{
        backgroundColor: 'var(--admin-color-surface)',
        borderColor: 'var(--admin-color-border)',
        boxShadow: 'var(--admin-shadow-sm)',
      }}
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2
            id="booking-status-heading"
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
      </div>

      {loading ? (
        <AdminLoadingState label="Loading status distribution..." size="medium" />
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
      ) : chartData.total === 0 ? (
        <AdminEmptyState
          title="No booking status data"
          description="Status distribution will appear once bookings are recorded."
        />
      ) : (
        <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:items-center">
          {/* Donut Chart */}
          <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
            <svg
              viewBox="0 0 160 160"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`${title}: ${chartData.total} total bookings`}
            >
              {chartData.segments.map((segment, index) => {
                const isHovered = hoveredIndex === index;
                return (
                  <motion.circle
                    key={segment.status}
                    cx="80"
                    cy="80"
                    r={chartData.radius}
                    fill="transparent"
                    stroke={segment.color}
                    strokeWidth={isHovered ? 22 : 18}
                    strokeDasharray={segment.dashArray}
                    strokeDashoffset={segment.dashOffset}
                    initial={shouldReduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.25, delay: index * 0.05 }}
                    className="cursor-pointer transition-all"
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                  />
                );
              })}
            </svg>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className="text-2xl font-bold tracking-tight"
                style={{ color: 'var(--admin-color-text-primary)' }}
              >
                {chartData.total}
              </span>
              <span
                className="text-xs"
                style={{ color: 'var(--admin-color-text-secondary)' }}
              >
                Total
              </span>
            </div>
          </div>

          {/* Legend */}
          <ul className="w-full flex-1 space-y-2">
            {chartData.segments.map((segment, index) => {
              const isHovered = hoveredIndex === index;
              return (
                <li
                  key={segment.status}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                    isHovered ? 'bg-slate-100' : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: segment.color }}
                      aria-hidden="true"
                    />
                    <span
                      className="font-medium"
                      style={{ color: 'var(--admin-color-text-primary)' }}
                    >
                      {segment.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className="font-semibold"
                      style={{ color: 'var(--admin-color-text-primary)' }}
                    >
                      {segment.count}
                    </span>
                    <span style={{ color: 'var(--admin-color-text-secondary)' }}>
                      ({segment.percent}%)
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Tooltip */}
          {hoveredIndex !== null && chartData.segments[hoveredIndex] && (
            <div
              role="status"
              className="pointer-events-none absolute right-2 top-0 rounded-lg px-3 py-1.5 text-xs shadow-sm"
              style={{
                backgroundColor: 'var(--admin-color-navy)',
                color: 'var(--admin-color-text-inverse)',
              }}
            >
              <span className="font-medium">
                {chartData.segments[hoveredIndex].status}:
              </span>{' '}
              <span>
                {chartData.segments[hoveredIndex].count} (
                {chartData.segments[hoveredIndex].percent}%)
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default BookingStatusDistribution;
