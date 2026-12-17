import { useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  Wrench,
  Package,
  CalendarCheck,
  Users,
  Wallet,
  Menu,
  X,
  Car,
} from 'lucide-react';
import OwnerOnboardingForm from './OwnerOnboardingForm';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'center-profile', label: 'Center Profile', icon: Building2 },
  { id: 'services', label: 'Services', icon: Wrench },
  { id: 'packages', label: 'Packages', icon: Package },
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { id: 'mechanics', label: 'Mechanics', icon: Users },
  { id: 'earnings', label: 'Earnings', icon: Wallet },
];

export default function OwnerDashboardLayout() {
  const [activeNav, setActiveNav] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentItem =
    NAV_ITEMS.find((item) => item.id === activeNav) || NAV_ITEMS[0];

  const handleSelectNav = (id) => {
    setActiveNav(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#F0F6FF] text-[#10233F]">
      {/* Mobile/Tablet backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#10233F]/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#10233F] text-white flex flex-col transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#1769D2] flex items-center justify-center">
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">AutoCare</span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-md text-white/80 hover:text-white hover:bg-white/10"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeNav;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#1769D2] text-white'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 text-xs text-white/60">
          Service Center Owner Portal
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-white border-b border-[#1769D2]/15 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#10233F] hover:bg-[#F0F6FF]"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-semibold text-[#10233F] truncate">
              {currentItem.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#F0F6FF] text-[#1769D2] border border-[#1769D2]/20">
              Owner Dashboard
            </span>
            <div className="w-9 h-9 rounded-full bg-[#1769D2] text-white flex items-center justify-center text-sm font-semibold">
              OW
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            {activeNav === 'center-profile' ? (
              <OwnerOnboardingForm onCancel={() => setActiveNav('overview')} />
            ) : (
              <div className="bg-white rounded-xl border border-[#1769D2]/15 p-6 shadow-xs">
                <div className="flex items-center gap-3 mb-2">
                  <currentItem.icon className="w-5 h-5 text-[#1769D2]" />
                  <h2 className="text-base sm:text-lg font-semibold text-[#10233F]">
                    {currentItem.label}
                  </h2>
                </div>
                <p className="text-sm text-[#10233F]/70">
                  Placeholder content area for {currentItem.label}.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
