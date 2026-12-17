import { ChevronRight } from 'lucide-react';
import '../styles/admin-tokens.css';

function AdminBreadcrumb({ items = [], className = '' }) {
  if (!items.length) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={`admin-theme flex items-center text-xs sm:text-sm ${className}`.trim()}
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li
              key={`${item.label}-${index}`}
              className="flex items-center gap-1.5"
            >
              {index > 0 && (
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: 'var(--admin-color-text-secondary)' }}
                  aria-hidden="true"
                />
              )}

              {!isLast && item.href ? (
                <a
                  href={item.href}
                  className="transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                  style={{ color: 'var(--admin-color-text-secondary)' }}
                >
                  {item.label}
                </a>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={isLast ? 'font-medium' : undefined}
                  style={{
                    color: isLast
                      ? 'var(--admin-color-text-primary)'
                      : 'var(--admin-color-text-secondary)',
                  }}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default AdminBreadcrumb;
