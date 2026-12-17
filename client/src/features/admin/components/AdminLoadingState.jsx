import { Loader2 } from 'lucide-react';
import '../styles/admin-tokens.css';

const SIZE_CLASSES = {
  small: {
    spinner: 'h-5 w-5',
    text: 'text-xs',
  },
  medium: {
    spinner: 'h-8 w-8',
    text: 'text-sm',
  },
  large: {
    spinner: 'h-11 w-11',
    text: 'text-base',
  },
};

function AdminLoadingState({
  label = 'Loading...',
  size = 'medium',
  fullPage = false,
  className = '',
}) {
  const sizeConfig = SIZE_CLASSES[size] || SIZE_CLASSES.medium;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`admin-theme flex flex-col items-center justify-center gap-3 text-center ${
        fullPage ? 'min-h-[60vh] w-full px-4' : 'py-8 px-4'
      } ${className}`.trim()}
    >
      <Loader2
        className={`${sizeConfig.spinner} motion-safe:animate-spin`}
        style={{ color: 'var(--admin-color-blue)' }}
        aria-hidden="true"
      />
      {label ? (
        <p
          className={`${sizeConfig.text} font-medium`}
          style={{ color: 'var(--admin-color-text-secondary)' }}
        >
          {label}
        </p>
      ) : (
        <span className="sr-only">Loading...</span>
      )}
    </div>
  );
}

export default AdminLoadingState;
