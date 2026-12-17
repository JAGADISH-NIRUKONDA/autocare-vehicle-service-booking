import { useState } from 'react';
import AdminSidebar from '../components/AdminSidebar.jsx';
import AdminHeader from '../components/AdminHeader.jsx';
import '../styles/admin-tokens.css';

function AdminLayout({
  children,
  currentPath,
  title = '',
  breadcrumbs = [],
  searchValue = '',
  onSearchChange,
  unreadCount = 0,
  onNotificationClick,
  adminName = '',
  adminRole = '',
  adminAvatarUrl = '',
  onProfileClick,
  onSettingsClick,
  onSignOut,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div
      className="admin-theme flex min-h-screen w-full"
      style={{ backgroundColor: 'var(--admin-color-bg)' }}
    >
      <AdminSidebar
        currentPath={currentPath}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          title={title}
          breadcrumbs={breadcrumbs}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          unreadCount={unreadCount}
          onNotificationClick={onNotificationClick}
          adminName={adminName}
          adminRole={adminRole}
          adminAvatarUrl={adminAvatarUrl}
          onProfileClick={onProfileClick}
          onSettingsClick={onSettingsClick}
          onSignOut={onSignOut}
          onMenuClick={() => setMobileOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}

export default AdminLayout;
