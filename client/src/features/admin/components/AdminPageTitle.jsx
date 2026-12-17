import { motion, useReducedMotion } from 'framer-motion';
import '../styles/admin-tokens.css';

function AdminPageTitle({ title, subtitle, action, className = '' }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className={`admin-theme mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${className}`.trim()}
    >
      <div className="min-w-0">
        <h1
          className="truncate text-xl font-bold tracking-tight sm:text-2xl"
          style={{ color: 'var(--admin-color-text-primary)' }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            className="mt-1 text-sm"
            style={{ color: 'var(--admin-color-text-secondary)' }}
          >
            {subtitle}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </motion.div>
  );
}

export default AdminPageTitle;
