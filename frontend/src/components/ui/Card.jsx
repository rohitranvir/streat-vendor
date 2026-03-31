// Pure UI component — no logic, no state, no API calls
export default function Card({ children, variant = 'default', className = '', ...props }) {
  const variants = {
    default:   'bg-surface border border-border shadow-soft',
    elevated:  'bg-surface border border-border shadow-card',
    clickable: 'bg-surface border border-border shadow-soft cursor-pointer hover:-translate-y-1 hover:shadow-modal hover:border-primary/20 transition-all duration-200',
    ghost:     'bg-transparent border-0',
    gradient:  'bg-gradient-to-br from-primary-light to-white border border-primary/10',
  };

  return (
    <div
      className={`rounded-xl overflow-hidden ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
