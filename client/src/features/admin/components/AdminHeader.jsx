import { Bell, ChevronRight, Search, User } from 'lucide-react';
import '../styles/admin-tokens.css';

function AdminHeader({
  title = '',
  breadcrumbs = [],
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Search...',
  hasUnreadNotifications = false,
  onNotificationClick,
  adminName = '',
  adminAvatarUrl = '',
  onProfileClick,
}) {
  return (
    <header
      className="admin-theme flex min-h-16 w-full items-center justify-between gap-4 border-b px-4 py-3 sm:px-6"
      style={{
        backgroundColor: 'var(--admin-color-surface)',
        borderColor: 'var(--admin-color-border)',
        color: 'var(--admin-color-text-primary)',
      }}
    >
      {/* Left: Title & Optional Breadcrumbs */}
      <div className="min-w-0 flex-1">
        {breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-0.5 flex items-center gap-1 text-xs">
            <ol className="flex flex-wrap items-center gap-1">
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                const label = typeof crumb === 'string' ? crumb : crumb.label;
                const href = typeof crumb === 'string' ? undefined : crumb.href;

                return (
                  <li key={`${label}-${index}`} className="flex items-center gap-1">
                    {index > 0 && (
                      <ChevronRight
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: 'var(--admin-color-text-secondary)' }}
                        aria-hidden="true"
                      />
                    )}
                    {href && !isLast ? (
                      <a
                        href={href}
                        className="transition-colors hover:underline"
                        style={{ color: 'var(--admin-color-text-secondary)' }}
                      >
                        {label}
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
                        {label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

        {title && (
          <h1
            className="truncate text-lg font-semibold tracking-tight sm:text-xl"
            style={{ color: 'var(--admin-color-text-primary)' }}
          >
            {title}
          </h1>
        )}
      </div>

      {/* Right: Search, Notifications, Profile */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {/* Search Input */}
        <div className="relative hidden sm:block">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--admin-color-text-secondary)' }}
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Search admin"
            className="h-9 w-48 rounded-lg border pl-9 pr-3 text-sm outline-none transition-colors focus:ring-2 md:w-64"
            style={{
              backgroundColor: 'var(--admin-color-bg)',
              borderColor: 'var(--admin-color-border)',
              color: 'var(--admin-color-text-primary)',
            }}
          />
        </div>

        {/* Notification Button */}
        <button
          type="button"
          onClick={onNotificationClick}
          aria-label={
            hasUnreadNotifications
              ? 'Notifications (unread)'
              : 'Notifications'
          }
          className="relative flex h-9 w-9 items-center justify-center rounded-lg border transition-colors hover:bg-slate-100"
          style={{
            borderColor: 'var(--admin-color-border)',
            color: 'var(--admin-color-text-primary)',
          }}
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {hasUnreadNotifications && (
            <span
              aria-hidden="true"
              className="absolute right-2 top-2 h-2 w-2 rounded-full ring-2 ring-white"
              style={{ backgroundColor: 'var(--admin-color-danger)' }}
            />
          )}
        </button>

        {/* Admin Profile Control */}
        <button
          type="button"
          onClick={onProfileClick}
          aria-label={adminName ? `Admin profile: ${adminName}` : 'Admin profile'}
          className="flex items-center gap-2.5 rounded-lg border px-2.5 py-1.5 text-sm font-medium transition-colors hover:bg-slate-100"
          style={{
            borderColor: 'var(--admin-color-border)',
            color: 'var(--admin-color-text-primary)',
          }}
        >
          {adminAvatarUrl ? (
            <img
              src={adminAvatarUrl}
              alt={adminName || 'Admin avatar'}
              className="h-6 w-6 rounded-full object-cover"
            />
          ) : (
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full text-white"
              style={{ backgroundColor: 'var(--admin-color-navy)' }}
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          )}
          {adminName && (
            <span className="hidden max-w-32 truncate md:inline">
              {adminName}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}

export default AdminHeader;
