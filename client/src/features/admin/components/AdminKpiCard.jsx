import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import '../styles/admin-tokens.css';

const TREND_STYLES = {
  up: {
    color: 'var(--admin-color-success)',
    backgroundColor: 'var(--admin-color-success-bg)',
    Icon: TrendingUp,
    label: 'Increasing',
  },
  down: {
    color: 'var(--admin-color-danger)',
    backgroundColor: 'var(--admin-color-danger-bg)',
    Icon: TrendingDown,
    label: 'Decreasing',
  },
  neutral: {
    color: 'var(--admin-color-text-secondary)',
    backgroundColor: 'var(--admin-color-bg)',
    Icon: Minus,
    label: 'No change',
  },
};

function AdminKpiCard({
  title,
  value,
  icon,
  trend,
  trendDirection = 'neutral',
  description,
  className = '',
}) {
  const trendConfig = TREND_STYLES[trendDirection] || TREND_STYLES.neutral;
  const TrendIcon = trendConfig.Icon;

  return (
    <article
      className={`admin-theme flex flex-col justify-between rounded-xl border p-5 ${className}`.trim()}
      style={{
        backgroundColor: 'var(--admin-color-surface)',
        borderColor: 'var(--admin-color-border)',
        boxShadow: 'var(--admin-shadow-sm)',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className="truncate text-sm font-medium"
            style={{ color: 'var(--admin-color-text-secondary)' }}
          >
            {title}
          </p>
          <p
            className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl"
            style={{ color: 'var(--admin-color-text-primary)' }}
          >
            {value}
          </p>
        </div>

        {icon && (
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: 'var(--admin-color-bg)',
              color: 'var(--admin-color-blue)',
            }}
            aria-hidden="true"
          >
            {icon}
          </div>
        )}
      </div>

      {(trend || description) && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {trend && (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium"
              style={{
                color: trendConfig.color,
                backgroundColor: trendConfig.backgroundColor,
              }}
            >
              <TrendIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="sr-only">{trendConfig.label}: </span>
              <span>{trend}</span>
            </span>
          )}

          {description && (
            <span style={{ color: 'var(--admin-color-text-secondary)' }}>
              {description}
            </span>
          )}
        </div>
      )}
    </article>
  );
}

export default AdminKpiCard;
