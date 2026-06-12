// Reusable Button component
const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconEnd,
  loading = false,
  className = '',
  ...props
}) => {
  const baseClasses = 'flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-primary text-on-primary hover:shadow-lg hover:opacity-95',
    secondary: 'bg-white border-2 border-outline-variant text-primary hover:bg-surface-container-low',
    outline: 'border border-outline text-on-surface-variant hover:bg-surface-container-low',
    danger: 'bg-error text-on-error hover:opacity-90',
    ghost: 'text-primary hover:bg-primary-fixed',
  };

  const sizes = {
    sm: 'px-4 py-2 text-label-sm',
    md: 'px-6 py-3 text-label-md',
    lg: 'px-8 py-4 text-body-md',
    icon: 'p-2',
  };

  return (
    <button
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      ) : icon ? (
        <span className="material-symbols-outlined text-[20px]">{icon}</span>
      ) : null}
      {children}
      {iconEnd && !loading && <span className="material-symbols-outlined text-[20px]">{iconEnd}</span>}
    </button>
  );
};

export default Button;
