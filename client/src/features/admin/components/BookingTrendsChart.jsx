import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import AdminEmptyState from './AdminEmptyState.jsx';
import AdminLoadingState from './AdminLoadingState.jsx';
import '../styles/admin-tokens.css';

const TIME_RANGES = [
  { key: '7d', label: '7 days' },
  { key: '30d', label: '30 days' },
  { key: '90d', label: '90 days' },
];

// Temporary demo data used only when no live API data is provided.
const DEMO_BOOKING_TRENDS = {
  '7d': [
    { label: 'Mon', bookings: 24 },
    { label: 'Tue', bookings: 31 },
    { label: 'Wed', bookings: 28 },
    { label: 'Thu', bookings: 39 },
    { label: 'Fri', bookings: 45 },
    { label: 'Sat', bookings: 58 },
    { label: 'Sun', bookings: 42 },
  ],
  '30d': [
    { label: 'Wk 1', bookings: 165 },
    { label: 'Wk 2', bookings: 192 },
    { label: 'Wk 3', bookings: 178 },
    { label: 'Wk 4', bookings: 224 },
  ],
  '90d': [
    { label: 'Month 1', bookings: 680 },
    { label: 'Month 2', bookings: 745 },
    { label: 'Month 3', bookings: 830 },
  ],
};

function BookingTrendsChart({
  data,
  loading = false,
  title = 'Booking Analytics',
  className = '',
}) {
  const [range, setRange] = useState('7d');
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const shouldReduceMotion = useReducedMotion();

  const isDemo = !data;
  const series = useMemo(() => {
    const source = data || DEMO_BOOKING_TRENDS;
    return Array.isArray(source) ? source : source[range] || [];
  }, [data, range]);

  const chartGeometry = useMemo(() => {
    if (!series.length) return null;

    const width = 560;
    const height = 220;
    const padLeft = 40;
    const padRight = 18;
    const padTop = 16;
    const padBottom = 32;
    const innerW = width - padLeft - padRight;
    const innerH = height - padTop - padBottom;

    const maxVal = Math.max(...series.map((d) => d.bookings), 1);
    const yMax = Math.ceil(maxVal * 1.15);

    const points = series.map((item, idx) => {
      const x =
        series.length === 1
          ? padLeft + innerW / 2
          : padLeft + (idx / (series.length - 1)) * innerW;
      const y = padTop + innerH - (item.bookings / yMax) * innerH;
      return { ...item, x, y };
    });

    const linePath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
      .join(' ');
    const areaPath = `${linePath} L ${points[points.length - 1].x} ${
      padTop + innerH
    } L ${points[0].x} ${padTop + innerH} Z`;

    const yTicks = [0, 0.5, 1].map((ratio) => ({
      value: Math.round(yMax * ratio),
      y: padTop + innerH - ratio * innerH,
    }));

    return { width, height, padLeft, padTop, innerH, points, linePath, areaPath, yTicks };
  }, [series]);

  return (
    <section
      aria-labelledby="booking-trends-heading"
      className={`admin-theme rounded-xl border p-5 sm:p-6 ${className}`.trim()}
      style={{
        backgroundColor: 'var(--admin-color-surface)',
        borderColor: 'var(--admin-color-border)',
        boxShadow: 'var(--admin-shadow-sm)',
      }}
    >
      {/* Header & Time-Range Filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h2
            id="booking-trends-heading"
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

        <div
          role="group"
          aria-label="Booking trends time range"
          className="inline-flex rounded-lg border p-0.5"
          style={{
            borderColor: 'var(--admin-color-border)',
            backgroundColor: 'var(--admin-color-bg)',
          }}
        >
          {TIME_RANGES.map((item) => {
            const active = range === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setRange(item.key);
                  setHoveredIndex(null);
                }}
                aria-pressed={active}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  active ? 'text-white shadow-xs' : 'hover:text-slate-900'
                }`}
                style={
                  active
                    ? { backgroundColor: 'var(--admin-color-blue)' }
                    : { color: 'var(--admin-color-text-secondary)' }
                }
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <AdminLoadingState label="Loading booking trends..." size="medium" />
      ) : !chartGeometry ? (
        <AdminEmptyState
          title="No booking trends available"
          description="Booking trend data will appear here once bookings are recorded."
        />
      ) : (
        <div className="relative w-full">
          <svg
            viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
            className="h-56 w-full overflow-visible"
            role="img"
            aria-label={`${title} chart for ${range}`}
          >
            <defs>
              <linearGradient id="bookingAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1769D2" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#1769D2" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Horizontal Gridlines & Y-Axis Labels */}
            {chartGeometry.yTicks.map((tick) => (
              <g key={tick.value}>
                <line
                  x1={chartGeometry.padLeft}
                  x2={chartGeometry.width - 18}
                  y1={tick.y}
                  y2={tick.y}
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                />
                <text
                  x={chartGeometry.padLeft - 8}
                  y={tick.y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="#64748B"
                >
                  {tick.value}
                </text>
              </g>
            ))}

            {/* Area Fill */}
            <path d={chartGeometry.areaPath} fill="url(#bookingAreaGrad)" />

            {/* Line */}
            <motion.path
              d={chartGeometry.linePath}
              fill="none"
              stroke="#1769D2"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={shouldReduceMotion ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            />

            {/* Data Points & X-Axis Labels */}
            {chartGeometry.points.map((point, index) => {
              const isHovered = hoveredIndex === index;
              return (
                <g key={point.label}>
                  <text
                    x={point.x}
                    y={chartGeometry.height - 8}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#64748B"
                  >
                    {point.label}
                  </text>

                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={isHovered ? 6 : 4}
                    fill={isHovered ? '#10233F' : '#1769D2'}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    className="cursor-pointer transition-all"
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                  />
                </g>
              );
            })}
          </svg>

          {/* Tooltip */}
          {hoveredIndex !== null && chartGeometry.points[hoveredIndex] && (
            <div
              role="status"
              className="pointer-events-none absolute right-2 top-2 rounded-lg border px-3 py-1.5 text-xs shadow-sm"
              style={{
                backgroundColor: 'var(--admin-color-navy)',
                borderColor: 'var(--admin-color-navy)',
                color: 'var(--admin-color-text-inverse)',
              }}
            >
              <span className="font-medium">
                {chartGeometry.points[hoveredIndex].label}:
              </span>{' '}
              <span>{chartGeometry.points[hoveredIndex].bookings} bookings</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default BookingTrendsChart;
