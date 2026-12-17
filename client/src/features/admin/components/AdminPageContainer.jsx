import '../styles/admin-tokens.css';

function AdminPageContainer({
  children,
  className = '',
  maxWidth = 'max-w-7xl',
}) {
  return (
    <div
      className={`admin-theme mx-auto w-full px-4 py-5 sm:px-6 sm:py-6 lg:px-8 ${maxWidth} ${className}`.trim()}
      style={{ color: 'var(--admin-color-text-primary)' }}
    >
      {children}
    </div>
  );
}

export default AdminPageContainer;
