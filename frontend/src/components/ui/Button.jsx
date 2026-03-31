// Pure UI component — no logic, no state, no API calls
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-200 ease-out select-none';

  const variants = {
    primary:
      'bg-gradient-to-r from-primary to-primary-dark text-white shadow-soft hover:shadow-glow hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:scale-100 disabled:shadow-none',
    secondary:
      'bg-secondary text-white shadow-soft hover:bg-secondary/90 hover:shadow-card hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50',
    outline:
      'border-2 border-primary text-primary hover:bg-primary hover:text-white hover:shadow-glow hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50',
    ghost:
      'text-text-secondary hover:bg-gray-100 hover:text-text-primary active:scale-[0.98] disabled:opacity-50',
    danger:
      'bg-gradient-to-r from-error to-red-600 text-white shadow-soft hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50',
    success:
      'bg-gradient-to-r from-success to-green-600 text-white shadow-soft hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50',
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-sm',
    lg: 'px-8 py-4 text-base',
  };

  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`${base} ${variants[variant]} ${sizes[size]} ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          <span>Loading...</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
