const variantMap = {
  success: 'bg-secondary/10 text-secondary',
  error: 'bg-error/10 text-error',
  warning: 'bg-tertiary-container/20 text-tertiary',
  info: 'bg-primary-fixed text-on-primary-fixed',
  neutral: 'bg-surface-container text-on-surface-variant',
};

const dotMap = {
  success: 'bg-secondary',
  error: 'bg-error',
  warning: 'bg-tertiary',
  info: 'bg-primary',
  neutral: 'bg-outline',
};

const Badge = ({ children, variant = 'neutral', dot = true, className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-label-sm font-semibold ${variantMap[variant]} ${className}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotMap[variant]}`} />}
      {children}
    </span>
  );
};

export const riskBadge = (attendance) => {
  if (attendance >= 80) return <Badge variant="success">Low Risk</Badge>;
  if (attendance >= 60) return <Badge variant="warning">Medium Risk</Badge>;
  return <Badge variant="error">High Risk</Badge>;
};

export const statusBadge = (status) => {
  const map = {
    Active: 'success',
    'On Leave': 'error',
    Inactive: 'neutral',
    Present: 'success',
    Absent: 'error',
    Late: 'warning',
  };
  return <Badge variant={map[status] || 'neutral'}>{status}</Badge>;
};

export default Badge;
