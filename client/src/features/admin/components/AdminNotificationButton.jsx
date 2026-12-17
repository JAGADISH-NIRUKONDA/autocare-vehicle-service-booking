import { motion } from 'framer-motion';
import { Bell } from 'lucide-react';
import '../styles/admin-tokens.css';

function AdminNotificationButton({
  unreadCount = 0,
  onClick,
  label = 'Notifications',
}) {
  const count = Number.isFinite(unreadCount) ? Math.max(0, unreadCount) : 0;
  const hasUnread = count > 0;
  const badgeText = count > 9 ? '9+' : String(count);
  const ariaLabel = hasUnread ? `${label} (${count} unread)` : label;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.12 }}
      className="admin-theme relative flex h-9 w-9 items-center justify-center rounded-lg border transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      style={{
        borderColor: 'var(--admin-color-border)',
        color: 'var(--admin-color-text-primary)',
      }}
    >
      <Bell className="h-4 w-4" aria-hidden="true" />
      {hasUnread && (
        <span
          aria-hidden="true"
          className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-white"
          style={{ backgroundColor: 'var(--admin-color-danger)' }}
        >
          {badgeText}
        </span>
      )}
    </motion.button>
  );
}

export default AdminNotificationButton;
