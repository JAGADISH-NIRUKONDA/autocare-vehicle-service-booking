import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Car,
  Search,
  CalendarPlus,
  ClipboardList,
  Activity,
  CreditCard,
  UserCog,
  LifeBuoy,
  Bell,
  Menu,
  X,
} from 'lucide-react';
import { listNotifications } from '../services/customerPortalService.js';

const NAV_ITEMS = [
  { key: 'overview', label: 'Overview', href: '/customer', icon: LayoutDashboard },
  { key: 'vehicles', label: 'My Vehicles', href: '/customer/vehicles', icon: Car },
  { key: 'services', label: 'Find Services', href: '/customer/services', icon: Search },
  { key: 'book', label: 'Book Appointment', href: '/customer/book', icon: CalendarPlus },
  { key: 'bookings', label: 'My Bookings', href: '/customer/bookings', icon: ClipboardList },
  { key: 'track', label: 'Track Service', href: '/customer/track', icon: Activity },
  { key: 'payments', label: 'Payments & Reviews', href: '/customer/payments', icon: CreditCard },
  { key: 'support', label: 'Help & Support', href: '/customer/support', icon: LifeBuoy },
  { key: 'profile', label: 'Profile & Settings', href: '/customer/profile', icon: UserCog },
];

export default function CustomerLayout({ activeKey = 'vehicles', onNavigate, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [readIds, setReadIds] = useState(() => new Set());

  useEffect(() => {
    let active = true;
    listNotifications()
      .then((list) => {
        if (active) setNotifications(list.slice(0, 6));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;

  const markAllRead = () => {
    setReadIds(new Set(notifications.map((n) => n.id)));
  };

  const handleNav = (e, item) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(item.key, item.href);
      setMobileOpen(false);
    }
  };

  const renderLinks = (compact = false) =>
    NAV_ITEMS.map((item) => {
      const Icon = item.icon;
      const active = item.key === activeKey;
      return (
        <a
          key={item.key}
          href={item.href}
          onClick={(e) => handleNav(e, item)}
          className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769D2] ${
            active
              ? 'bg-[#1769D2] text-white shadow-sm'
              : 'text-slate-300 hover:bg-white/10 hover:text-white'
          } ${compact ? 'justify-center px-2 py-2 text-xs flex-col gap-1' : ''}`}
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className={compact ? 'truncate max-w-[64px]' : ''}>{item.label}</span>
        </a>
      );
    });

  return (
    <div className="min-h-screen bg-[#F4F8FD] text-[#10233F] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-[#10233F] text-white shrink-0">
        <div className="px-6 py-5 border-b border-white/10 flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-[#1769D2] flex items-center justify-center">
            <Car className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="font-semibold tracking-tight text-base leading-tight">AutoCare</p>
            <p className="text-xs text-slate-300">Customer Portal</p>
          </div>
        </div>
        <nav aria-label="Customer Navigation" className="flex-1 p-4 space-y-1.5">
          {renderLinks()}
        </nav>
      </aside>

      {/* Tablet/Mobile Top Bar */}
      <header className="lg:hidden bg-[#10233F] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-[#1769D2] flex items-center justify-center">
            <Car className="h-4 w-4 text-white" />
          </div>
          <span className="font-semibold text-sm">AutoCare Customer</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setBellOpen((p) => !p)}
            aria-label="Toggle mobile notifications"
            className="relative p-2 rounded-lg hover:bg-white/10"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#1769D2]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="p-2 rounded-lg hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-[#10233F]/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <nav
            aria-label="Mobile Navigation"
            className="relative w-64 max-w-[80vw] bg-[#10233F] text-white p-4 space-y-1.5 z-50 h-full overflow-y-auto"
          >
            {renderLinks()}
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 pb-20 lg:pb-8">
        {/* Top Utility Bar with Notification Bell */}
        <div className="hidden lg:flex items-center justify-end px-8 pt-5 relative">
          <button
            type="button"
            onClick={() => setBellOpen((p) => !p)}
            aria-label="Toggle notifications"
            className="relative inline-flex items-center justify-center rounded-xl bg-white border border-slate-200 p-2.5 text-[#10233F] shadow-sm hover:bg-slate-50"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 h-4 min-w-[16px] rounded-full bg-[#1769D2] px-1 text-[10px] font-bold text-white flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {bellOpen && (
            <div className="absolute right-8 top-16 z-40 w-80 rounded-2xl border border-slate-200 bg-white shadow-xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#10233F]">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-xs font-semibold text-[#1769D2] hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">No notifications yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                  {notifications.map((n) => (
                    <li key={n.id} className="py-2">
                      <button
                        type="button"
                        onClick={() => {
                          setReadIds((prev) => new Set([...prev, n.id]));
                          setBellOpen(false);
                          onNavigate?.('track', `/customer/track/${n.bookingId}`, {
                            bookingId: n.bookingId,
                          });
                        }}
                        className="w-full text-left hover:bg-slate-50 rounded-lg p-1"
                      >
                        <p className="text-xs font-semibold text-[#10233F] capitalize">{n.title}</p>
                        <p className="text-[11px] text-slate-500">{n.message}</p>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-6">{children}</div>
      </main>

      {/* Mobile Bottom Quick Nav */}
      <nav
        aria-label="Quick Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 bg-[#10233F] border-t border-white/10 grid grid-cols-5 gap-1 px-2 py-1.5 z-30"
      >
        {[NAV_ITEMS[0], NAV_ITEMS[1], NAV_ITEMS[2], NAV_ITEMS[4]].map((item) => {
          const Icon = item.icon;
          const active = item.key === activeKey;
          return (
            <a
              key={item.key}
              href={item.href}
              onClick={(e) => handleNav(e, item)}
              className={`flex flex-col items-center justify-center rounded-lg py-1.5 text-[11px] font-medium ${
                active ? 'text-white bg-[#1769D2]' : 'text-slate-300'
              }`}
            >
              <Icon className="h-4 w-4 mb-0.5" aria-hidden="true" />
              <span className="truncate max-w-[64px]">{item.label.split(' ')[0]}</span>
            </a>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex flex-col items-center justify-center rounded-lg py-1.5 text-[11px] font-medium text-slate-300 hover:text-white"
        >
          <Menu className="h-4 w-4 mb-0.5" aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
