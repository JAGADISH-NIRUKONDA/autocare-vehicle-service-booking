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

function AdminSidebar({ currentPath }) {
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
      className="admin-theme flex h-screen w-64 shrink-0 flex-col border-r"
      style={{
        backgroundColor: 'var(--admin-color-navy)',
        borderColor: 'rgb(255 255 255 / 0.1)',
        color: 'var(--admin-color-text-inverse)',
      }}
    >
      {/* Brand Area */}
      <div
        className="flex h-16 shrink-0 items-center gap-3 border-b px-5"
        style={{ borderColor: 'rgb(255 255 255 / 0.1)' }}
      >
        <div
          className="flex h-9 w-9 items-center justify-center rounded-lg"
          style={{ backgroundColor: 'var(--admin-color-blue)' }}
        >
          <Car className="h-5 w-5 text-white" aria-hidden="true" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-base font-bold tracking-tight text-white">
            AutoCare
          </span>
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-300">
            Super Admin
          </span>
        </div>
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
                  whileHover={{ x: 2 }}
                  transition={{ duration: 0.15 }}
                  className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'text-white shadow-sm'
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
                  <span className="truncate">{item.label}</span>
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
