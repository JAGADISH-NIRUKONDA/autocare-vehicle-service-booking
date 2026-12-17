import { Inbox } from 'lucide-react';
import '../styles/admin-tokens.css';

function AdminEmptyState({
  title,
  description,
  icon,
  action,
  className = '',
}) {
  return (
    <section
      aria-label={title}
      className={`admin-theme flex flex-col items-center justify-center rounded-xl border px-6 py-12 text-center ${className}`.trim()}
      style={{
        backgroundColor: 'var(--admin-color-surface)',
        borderColor: 'var(--admin-color-border)',
        boxShadow: 'var(--admin-shadow-sm)',
      }}
    >
      <div
        className="mb-4 flex h-12 w-12 items-center justify-center rounded-full"
        style={{
          backgroundColor: 'var(--admin-color-bg)',
          color: 'var(--admin-color-text-secondary)',
        }}
        aria-hidden="true"
      >
        {icon || <Inbox className="h-6 w-6" />}
      </div>

      <h2
        className="text-base font-semibold sm:text-lg"
        style={{ color: 'var(--admin-color-text-primary)' }}
      >
        {title}
      </h2>

      {description && (
        <p
          className="mt-1.5 max-w-md text-sm"
          style={{ color: 'var(--admin-color-text-secondary)' }}
        >
          {description}
        </p>
      )}

      {action && <div className="mt-5">{action}</div>}
    </section>
  );
}

export default AdminEmptyState;
