import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  UserRound,
  Building2,
  MapPin,
  Wrench,
  Tags,
  Package,
  CalendarCheck,
  CreditCard,
  MessageSquareWarning,
  Star,
  Bell,
  ClipboardList,
  ChartNoAxesCombined,
  Settings,
  Car,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import '../styles/admin-tokens.css';

const NAV_ITEMS = [
  { label: 'Overview', path: '/admin', icon: LayoutDashboard },
  { label: 'Users', path: '/admin/users', icon: Users },
  { label: 'Customers', path: '/admin/customers', icon: UserRound },
  { label: 'Service Owners', path: '/admin/service-owners', icon: Building2 },
  { label: 'Service Centers', path: '/admin/service-centers', icon: MapPin },
  { label: 'Mechanics', path: '/admin/mechanics', icon: Wrench },
  { label: 'Categories', path: '/admin/categories', icon: Tags },
  { label: 'Packages', path: '/admin/packages', icon: Package },
  { label: 'Bookings', path: '/admin/bookings', icon: CalendarCheck },
  { label: 'Payments', path: '/admin/payments', icon: CreditCard },
  { label: 'Complaints', path: '/admin/complaints', icon: MessageSquareWarning },
  { label: 'Reviews', path: '/admin/reviews', icon: Star },
  { label: 'Notifications', path: '/admin/notifications', icon: Bell },
  { label: 'Audit Logs', path: '/admin/audit-logs', icon: ClipboardList },
  { label: 'Reports', path: '/admin/reports', icon: ChartNoAxesCombined },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
];

function AdminSidebar({
  currentPath,
  collapsed: controlledCollapsed,
  onToggleCollapse,
}) {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed =
    controlledCollapsed !== undefined ? controlledCollapsed : internalCollapsed;

  const handleToggle = () => {
    if (onToggleCollapse) {
      onToggleCollapse(!isCollapsed);
    } else {
      setInternalCollapsed((prev) => !prev);
    }
  };

  const activePath =
    currentPath ??
    (typeof window !== 'undefined' ? window.location.pathname : '/admin');

  const isItemActive = (itemPath) => {
    if (itemPath === '/admin') {
      return activePath === '/admin' || activePath === '/admin/';
    }
    return activePath === itemPath || activePath.startsWith(`${itemPath}/`);
  };

  return (
    <aside
      aria-label="Admin navigation"
      className={`admin-theme flex h-screen shrink-0 flex-col overflow-hidden border-r transition-[width] duration-200 ease-in-out ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
      style={{
        backgroundColor: 'var(--admin-color-navy)',
        borderColor: 'rgb(255 255 255 / 0.1)',
        color: 'var(--admin-color-text-inverse)',
      }}
    >
      {/* Brand Area & Collapse Toggle */}
      <div
        className={`flex h-16 shrink-0 items-center border-b ${
          isCollapsed ? 'justify-center gap-1 px-2' : 'justify-between px-4'
        }`}
        style={{ borderColor: 'rgb(255 255 255 / 0.1)' }}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: 'var(--admin-color-blue)' }}
          >
            <Car className="h-5 w-5 text-white" aria-hidden="true" />
          </div>
          {!isCollapsed && (
            <div className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-base font-bold tracking-tight text-white">
                AutoCare
              </span>
              <span className="truncate text-[11px] font-medium uppercase tracking-wider text-slate-300">
                Super Admin
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={!isCollapsed}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          {isCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Scrollable Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item.path);

            return (
              <li key={item.path}>
                <motion.a
                  href={item.path}
                  aria-current={active ? 'page' : undefined}
                  aria-label={isCollapsed ? item.label : undefined}
                  title={isCollapsed ? item.label : undefined}
                  whileHover={isCollapsed ? undefined : { x: 2 }}
                  transition={{ duration: 0.15 }}
                  className={`group relative flex items-center rounded-lg py-2.5 text-sm font-medium transition-all duration-150 ${
                    isCollapsed ? 'justify-center px-2' : 'gap-3 px-3'
                  } ${
                    active
                      ? 'font-semibold text-white shadow-sm'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                  style={
                    active
                      ? { backgroundColor: 'var(--admin-color-blue)' }
                      : undefined
                  }
                >
                  <Icon
                    strokeWidth={1.75}
                    className={`h-4 w-4 shrink-0 transition-all duration-150 group-hover:scale-110 ${
                      active
                        ? 'text-white'
                        : 'text-slate-300 group-hover:text-white'
                    }`}
                    aria-hidden="true"
                  />
                  {!isCollapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                </motion.a>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}

export default AdminSidebar;
