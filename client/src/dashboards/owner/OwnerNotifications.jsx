import { useState } from 'react';
import {
  Bell,
  CalendarCheck,
  Wallet,
  Wrench,
  Check,
  Trash2,
} from 'lucide-react';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    type: 'booking',
    title: 'New Booking Request',
    message: 'Vikram Rao booked AC Service & Filter Clean for 18 Dec.',
    time: '5 mins ago',
    read: false,
  },
  {
    id: 'notif-2',
    type: 'payment',
    title: 'Payout Settled',
    message: '₹18,450 has been credited to your registered bank account.',
    time: '1 hr ago',
    read: false,
  },
  {
    id: 'notif-3',
    type: 'mechanic',
    title: 'Job Completed',
    message: 'Karthik Gowda marked booking BK-1042 as completed.',
    time: '3 hrs ago',
    read: true,
  },
];

const TYPE_ICONS = {
  booking: CalendarCheck,
  payment: Wallet,
  mechanic: Wrench,
};

export default function OwnerNotifications() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const clearAll = () => {
    setNotifications([]);
  };

  return (
    <div className="relative inline-block">
      {/* Notification Bell */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative p-2 rounded-xl text-[#10233F] hover:bg-[#F0F6FF] transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1769D2] text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-[#1769D2]/15 shadow-lg z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-[#1769D2]/10 flex items-center justify-between bg-[#F0F6FF]/60">
            <span className="text-sm font-semibold text-[#10233F]">
              Notifications ({unreadCount} unread)
            </span>
            {notifications.length > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear All
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#10233F]/60">
              You have no notifications.
            </div>
          ) : (
            <ul className="divide-y divide-[#1769D2]/10 max-h-80 overflow-y-auto">
              {notifications.map((item) => {
                const Icon = TYPE_ICONS[item.type] || Bell;
                return (
                  <li
                    key={item.id}
                    className={`p-3.5 flex items-start gap-3 transition-colors ${
                      item.read ? 'bg-white' : 'bg-[#F0F6FF]/50'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#1769D2]/10 text-[#1769D2] flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#10233F] truncate">
                          {item.title}
                        </p>
                        <span className="text-[11px] text-[#10233F]/55 shrink-0">
                          {item.time}
                        </span>
                      </div>
                      <p className="text-xs text-[#10233F]/75 mt-0.5">
                        {item.message}
                      </p>
                      {!item.read && (
                        <button
                          type="button"
                          onClick={() => markAsRead(item.id)}
                          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#1769D2] hover:underline"
                        >
                          <Check className="w-3 h-3" />
                          Mark as Read
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
