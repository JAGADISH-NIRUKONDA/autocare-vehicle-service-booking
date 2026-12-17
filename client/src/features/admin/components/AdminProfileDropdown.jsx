import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LogOut, Settings, User } from 'lucide-react';
import '../styles/admin-tokens.css';

function AdminProfileDropdown({
  adminName = '',
  adminRole = '',
  adminAvatarUrl = '',
  onProfileClick,
  onSettingsClick,
  onSignOut,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const itemRefs = useRef([]);

  const menuItems = [
    { label: 'Admin profile', icon: User, onSelect: onProfileClick },
    { label: 'Account settings', icon: Settings, onSelect: onSettingsClick },
    { label: 'Sign out', icon: LogOut, onSelect: onSignOut, danger: true },
  ];

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleMenuKeyDown = (event) => {
    const items = itemRefs.current.filter(Boolean);
    if (!items.length) return;

    const currentIndex = items.indexOf(document.activeElement);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
      items[nextIndex]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prevIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
      items[prevIndex]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  const handleSelect = (callback) => {
    setIsOpen(false);
    callback?.();
  };

  return (
    <div ref={containerRef} className="admin-theme relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={adminName ? `Admin profile: ${adminName}` : 'Admin profile'}
        className="flex items-center gap-2.5 rounded-lg border px-2.5 py-1.5 text-left text-sm transition-colors hover:bg-slate-100"
        style={{
          borderColor: 'var(--admin-color-border)',
          color: 'var(--admin-color-text-primary)',
        }}
      >
        {adminAvatarUrl ? (
          <img
            src={adminAvatarUrl}
            alt={adminName || 'Admin avatar'}
            className="h-7 w-7 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white"
            style={{ backgroundColor: 'var(--admin-color-navy)' }}
          >
            <User className="h-4 w-4" aria-hidden="true" />
          </span>
        )}

        {(adminName || adminRole) && (
          <span className="hidden min-w-0 flex-col leading-tight md:flex">
            {adminName && (
              <span className="max-w-32 truncate text-sm font-medium">
                {adminName}
              </span>
            )}
            {adminRole && (
              <span
                className="max-w-32 truncate text-xs"
                style={{ color: 'var(--admin-color-text-secondary)' }}
              >
                {adminRole}
              </span>
            )}
          </span>
        )}

        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
          style={{ color: 'var(--admin-color-text-secondary)' }}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="menu"
            aria-label="Admin account menu"
            onKeyDown={handleMenuKeyDown}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 z-50 mt-2 w-56 max-w-[calc(100vw-2rem)] origin-top-right rounded-xl border py-1.5"
            style={{
              backgroundColor: 'var(--admin-color-surface)',
              borderColor: 'var(--admin-color-border)',
              boxShadow: 'var(--admin-shadow-lg)',
            }}
          >
            {(adminName || adminRole) && (
              <div
                className="border-b px-3.5 py-2 md:hidden"
                style={{ borderColor: 'var(--admin-color-border)' }}
              >
                {adminName && (
                  <p
                    className="truncate text-sm font-semibold"
                    style={{ color: 'var(--admin-color-text-primary)' }}
                  >
                    {adminName}
                  </p>
                )}
                {adminRole && (
                  <p
                    className="truncate text-xs"
                    style={{ color: 'var(--admin-color-text-secondary)' }}
                  >
                    {adminRole}
                  </p>
                )}
              </div>
            )}

            {menuItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  type="button"
                  role="menuitem"
                  onClick={() => handleSelect(item.onSelect)}
                  className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm transition-colors ${
                    item.danger
                      ? 'hover:bg-red-50'
                      : 'hover:bg-slate-100'
                  }`}
                  style={{
                    color: item.danger
                      ? 'var(--admin-color-danger)'
                      : 'var(--admin-color-text-primary)',
                  }}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AdminProfileDropdown;
