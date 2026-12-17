import { useState } from 'react';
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
  Menu,
  X,
} from 'lucide-react';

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
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="p-2 rounded-lg hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">{children}</div>
      </main>

      {/* Mobile Bottom Quick Nav */}
      <nav
        aria-label="Quick Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 bg-[#10233F] border-t border-white/10 grid grid-cols-4 gap-1 px-2 py-1.5 z-30"
      >
        {NAV_ITEMS.slice(0, 4).map((item) => {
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
              <span className="truncate max-w-[72px]">{item.label.split(' ')[0]}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}
