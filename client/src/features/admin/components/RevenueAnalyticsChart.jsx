import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import AdminEmptyState from './AdminEmptyState.jsx';
import AdminLoadingState from './AdminLoadingState.jsx';
import '../styles/admin-tokens.css';

function formatCurrency(amount, currency = 'INR') {
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount ?? 0);
  } catch {
    return `${currency} ${amount ?? 0}`;
  }
}

function RevenueAnalyticsChart({
  data = [],
  totalRevenue = 0,
  loading = false,
  error = '',
  currency = 'INR',
  title = 'Revenue Analytics',
  className = '',
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const shouldReduceMotion = useReducedMotion();

  const chartGeometry = useMemo(() => {
    if (!data || !data.length) return null;

    const width = 560;
    const height = 220;
    const padLeft = 56;
    const padRight = 18;
    const padTop = 16;
    const padBottom = 32;
    const innerW = width - padLeft - padRight;
    const innerH = height - padTop - padBottom;

    const maxVal = Math.max(...data.map((d) => d.revenue || 0), 1);
    const yMax = Math.ceil(maxVal * 1.15);

    const points = data.map((item, idx) => {
      const x =
        data.length === 1
          ? padLeft + innerW / 2
          : padLeft + (idx / (data.length - 1)) * innerW;
      const y = padTop + innerH - ((item.revenue || 0) / yMax) * innerH;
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

    return { width, height, padLeft, points, linePath, areaPath, yTicks };
  }, [data]);

  return (
    <section
      aria-labelledby="revenue-analytics-heading"
      className={`admin-theme rounded-xl border p-5 sm:p-6 ${className}`.trim()}
      style={{
        backgroundColor: 'var(--admin-color-surface)',
        borderColor: 'var(--admin-color-border)',
        boxShadow: 'var(--admin-shadow-sm)',
      }}
    >
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <h2
          id="revenue-analytics-heading"
          className="text-base font-semibold"
          style={{ color: 'var(--admin-color-text-primary)' }}
        >
          {title}
        </h2>
        <p
          className="text-sm font-semibold"
          style={{ color: 'var(--admin-color-blue)' }}
        >
          Period Total: {formatCurrency(totalRevenue, currency)}
        </p>
      </div>

      {loading ? (
        <AdminLoadingState label="Loading revenue analytics..." size="medium" />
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
      ) : !chartGeometry ? (
        <AdminEmptyState
          title="No revenue data"
          description="Completed booking revenue for the selected period will appear here."
        />
      ) : (
        <div className="relative w-full">
          <svg
            viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
            className="h-56 w-full overflow-visible"
            role="img"
            aria-label={`${title} chart`}
          >
            <defs>
              <linearGradient id="revenueAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#15803D" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#15803D" stopOpacity="0" />
              </linearGradient>
            </defs>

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
                  fontSize="10"
                  fill="#64748B"
                >
                  {formatCurrency(tick.value, currency)}
                </text>
              </g>
            ))}

            <path d={chartGeometry.areaPath} fill="url(#revenueAreaGrad)" />

            <motion.path
              d={chartGeometry.linePath}
              fill="none"
              stroke="#15803D"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={shouldReduceMotion ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            />

            {chartGeometry.points.map((point, index) => {
              const isHovered = hoveredIndex === index;
              return (
                <g key={point.date}>
                  <text
                    x={point.x}
                    y={chartGeometry.height - 8}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#64748B"
                  >
                    {point.date}
                  </text>
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={isHovered ? 6 : 4}
                    fill={isHovered ? '#10233F' : '#15803D'}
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

          {hoveredIndex !== null && chartGeometry.points[hoveredIndex] && (
            <div
              role="status"
              className="pointer-events-none absolute right-2 top-2 rounded-lg px-3 py-1.5 text-xs shadow-sm"
              style={{
                backgroundColor: 'var(--admin-color-navy)',
                color: 'var(--admin-color-text-inverse)',
              }}
            >
              <span className="font-medium">
                {chartGeometry.points[hoveredIndex].date}:
              </span>{' '}
              <span>
                {formatCurrency(
                  chartGeometry.points[hoveredIndex].revenue,
                  currency
                )}
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default RevenueAnalyticsChart;
