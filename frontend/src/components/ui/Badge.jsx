// Pure UI component — no logic, no state, no API calls
export default function Badge({ children, variant = 'primary', dot = false, className = '' }) {
  const variants = {
    primary:   'bg-primary/10 text-primary',
    success:   'bg-success/10 text-success',
    danger:    'bg-error/10 text-error',
    warning:   'bg-warning/10 text-warning',
    info:      'bg-secondary/10 text-secondary',
    dark:      'bg-gray-800 text-white',
    grey:      'bg-gray-100 text-text-secondary',
  };

  const dots = {
    primary: 'bg-primary',
    success: 'bg-success',
    danger:  'bg-error',
    warning: 'bg-warning',
    info:    'bg-secondary',
    dark:    'bg-gray-400',
    grey:    'bg-gray-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${variants[variant]} ${className}`}
    >
      {dot && (
        <span className={`w-1.5 h-1.5 rounded-full ${dots[variant]}`} />
      )}
      {children}
    </span>
  );
}
