const StatsCard = ({ label, value, icon, trend, color = 'primary', className = '' }) => {
  const colorMap = {
    primary: { bg: 'bg-primary-container', text: 'text-on-primary-container', icon: 'text-on-primary-container' },
    success: { bg: 'bg-secondary/10', text: 'text-secondary', icon: 'text-secondary' },
    error: { bg: 'bg-error/10', text: 'text-error', icon: 'text-error' },
    warning: { bg: 'bg-tertiary-container/20', text: 'text-tertiary', icon: 'text-tertiary' },
    neutral: { bg: 'bg-surface-container', text: 'text-on-surface', icon: 'text-on-surface-variant' },
  };

  const c = colorMap[color] || colorMap.neutral;

  return (
    <div className={`${c.bg} rounded-xl p-6 flex flex-col gap-2 hover:shadow-md transition-shadow ${className}`}>
      <div className="flex items-center justify-between">
        <span className={`text-label-sm font-label-sm ${c.text} opacity-80 uppercase tracking-wider`}>{label}</span>
        {icon && (
          <div className={`w-9 h-9 rounded-lg bg-white/30 flex items-center justify-center ${c.icon}`}>
            <span className="material-symbols-outlined text-[20px]">{icon}</span>
          </div>
        )}
      </div>
      <span className={`text-headline-md font-headline-md ${c.text}`}>{value}</span>
      {trend && (
        <div className="flex items-center gap-1 text-label-sm">
          <span className="material-symbols-outlined text-[14px]">
            {trend > 0 ? 'trending_up' : 'trending_down'}
          </span>
          <span className={trend > 0 ? 'text-secondary' : 'text-error'}>
            {trend > 0 ? '+' : ''}{trend}% vs last month
          </span>
        </div>
      )}
    </div>
  );
};

export default StatsCard;
