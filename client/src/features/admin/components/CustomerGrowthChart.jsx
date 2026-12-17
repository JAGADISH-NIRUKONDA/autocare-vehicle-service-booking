import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import AdminEmptyState from './AdminEmptyState.jsx';
import AdminLoadingState from './AdminLoadingState.jsx';
import '../styles/admin-tokens.css';

// Temporary demo data used only when no live API data is provided.
const DEMO_CUSTOMER_GROWTH = [
  { month: 'Jan', customers: 120 },
  { month: 'Feb', customers: 158 },
  { month: 'Mar', customers: 194 },
  { month: 'Apr', customers: 230 },
  { month: 'May', customers: 285 },
  { month: 'Jun', customers: 340 },
];

function CustomerGrowthChart({
  data,
  loading = false,
  title = 'Customer Growth',
  description = 'Monthly customer registrations',
  className = '',
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const shouldReduceMotion = useReducedMotion();
  const isDemo = !data;
  const series = data || DEMO_CUSTOMER_GROWTH;

  const chartData = useMemo(() => {
    if (!series.length) return null;
    const maxVal = Math.max(...series.map((d) => d.customers || 0), 1);
    const yMax = Math.ceil(maxVal * 1.15);
    return { series, yMax };
  }, [series]);

  return (
    <section
      aria-labelledby="customer-growth-heading"
      className={`admin-theme rounded-xl border p-5 sm:p-6 ${className}`.trim()}
      style={{
        backgroundColor: 'var(--admin-color-surface)',
        borderColor: 'var(--admin-color-border)',
        boxShadow: 'var(--admin-shadow-sm)',
      }}
    >
      {/* Header */}
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h2
              id="customer-growth-heading"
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
          {description && (
            <p
              className="mt-0.5 text-xs"
              style={{ color: 'var(--admin-color-text-secondary)' }}
            >
              {description}
            </p>
          )}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <AdminLoadingState label="Loading customer growth..." size="medium" />
      ) : !chartData ? (
        <AdminEmptyState
          title="No customer growth data"
          description="Monthly customer registration trends will appear here once customers sign up."
        />
      ) : (
        <div className="relative w-full">
          <div
            className="flex h-52 items-end justify-between gap-2 sm:gap-4 pt-6"
            role="img"
            aria-label={`${title}: ${description}`}
          >
            {chartData.series.map((item, index) => {
              const count = item.customers || 0;
              const heightPercent = Math.max(
                Math.round((count / chartData.yMax) * 100),
                4
              );
              const isHovered = hoveredIndex === index;

              return (
                <div
                  key={item.month}
                  className="relative flex h-full flex-1 flex-col items-center justify-end gap-2"
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  {isHovered && (
                    <div
                      role="status"
                      className="pointer-events-none absolute -top-2 z-10 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium shadow-sm"
                      style={{
                        backgroundColor: 'var(--admin-color-navy)',
                        color: 'var(--admin-color-text-inverse)',
                      }}
                    >
                      {item.month}: {count}
                    </div>
                  )}

                  <span
                    className="text-[11px] font-medium"
                    style={{ color: 'var(--admin-color-text-secondary)' }}
                  >
                    {count}
                  </span>

                  <div className="flex w-full flex-1 items-end justify-center">
                    <motion.div
                      initial={shouldReduceMotion ? false : { height: 0 }}
                      animate={{ height: `${heightPercent}%` }}
                      transition={{ duration: 0.35, delay: index * 0.05 }}
                      className="w-full max-w-10 cursor-pointer rounded-t-md transition-colors"
                      style={{
                        backgroundColor: isHovered
                          ? 'var(--admin-color-navy)'
                          : 'var(--admin-color-blue)',
                      }}
                    />
                  </div>

                  <span
                    className="text-xs font-medium"
                    style={{ color: 'var(--admin-color-text-secondary)' }}
                  >
                    {item.month}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

export default CustomerGrowthChart;
