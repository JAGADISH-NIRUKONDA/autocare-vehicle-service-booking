import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  MapPin,
  Wrench,
} from 'lucide-react';
import AdminEmptyState from './AdminEmptyState.jsx';
import AdminLoadingState from './AdminLoadingState.jsx';
import '../styles/admin-tokens.css';

// Temporary demo data used only when no live API data is provided.
const DEMO_PENDING_APPROVALS = [
  {
    key: 'service-centers',
    label: 'Service center approvals pending',
    count: 4,
    href: '/admin/service-centers',
    icon: MapPin,
  },
  {
    key: 'service-owners',
    label: 'Service owner approvals pending',
    count: 3,
    href: '/admin/service-owners',
    icon: Building2,
  },
  {
    key: 'mechanics',
    label: 'Mechanic verification requests pending',
    count: 7,
    href: '/admin/mechanics',
    icon: Wrench,
  },
];

function PendingApprovalsSummary({
  items,
  loading = false,
  error = '',
  title = 'Pending Approvals',
  className = '',
}) {
  const shouldReduceMotion = useReducedMotion();
  const isDemo = !items;
  const list = items || DEMO_PENDING_APPROVALS;

  return (
    <section
      aria-labelledby="pending-approvals-heading"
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
            id="pending-approvals-heading"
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
        <AdminLoadingState label="Loading pending approvals..." size="small" />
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
      ) : !list.length ? (
        <AdminEmptyState
          title="No pending approvals"
          description="All service center, owner, and mechanic requests are up to date."
        />
      ) : (
        <ul className="divide-y" style={{ borderColor: 'var(--admin-color-border)' }}>
          {list.map((item, index) => {
            const Icon = item.icon || MapPin;
            const hasPending = item.count > 0;

            return (
              <motion.li
                key={item.key || item.label}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15, delay: index * 0.04 }}
                className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                style={{ borderColor: 'var(--admin-color-border)' }}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: 'var(--admin-color-bg)',
                      color: 'var(--admin-color-blue)',
                    }}
                    aria-hidden="true"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span
                    className="truncate text-sm font-medium"
                    style={{ color: 'var(--admin-color-text-primary)' }}
                  >
                    {item.label}
                  </span>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                  <span
                    className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
                    style={{
                      backgroundColor: hasPending
                        ? 'var(--admin-color-warning-bg)'
                        : 'var(--admin-color-bg)',
                      color: hasPending
                        ? 'var(--admin-color-warning)'
                        : 'var(--admin-color-text-secondary)',
                    }}
                  >
                    {item.count} pending
                  </span>

                  {item.href && (
                    <a
                      href={item.href}
                      className="inline-flex items-center gap-1 text-xs font-semibold transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                      style={{ color: 'var(--admin-color-blue)' }}
                    >
                      <span>View All</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </motion.li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default PendingApprovalsSummary;
