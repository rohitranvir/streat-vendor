// Pure UI component — no logic, no state, no API calls
export function LoadingSpinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-[3px]',
    xl: 'h-16 w-16 border-4',
  };

  return (
    <div
      className={`animate-spin rounded-full border-primary/20 border-t-primary ${sizes[size]} ${className}`}
    />
  );
}

export function PageLoader({ message = 'Loading...' }) {
  return (
    <div className="fixed inset-0 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center z-50 gap-4">
      <div className="relative">
        <div className="h-16 w-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-8 w-8 rounded-full bg-primary/10" />
        </div>
      </div>
      <p className="text-text-secondary font-medium font-body text-sm">{message}</p>
    </div>
  );
}

export function InlineLoader({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="h-12 w-12 rounded-full border-[3px] border-primary/20 border-t-primary animate-spin" />
      <p className="text-text-secondary font-medium text-sm">{message}</p>
    </div>
  );
}

export default LoadingSpinner;
