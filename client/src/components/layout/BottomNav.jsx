import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const adminTabs = [
  { to: '/admin/dashboard', icon: 'dashboard', label: 'Home' },
  { to: '/admin/students', icon: 'group', label: 'Students' },
  { to: '/admin/reports', icon: 'assessment', label: 'Reports' },
  { to: '/ai-insights', icon: 'psychology', label: 'AI' },
];

const facultyTabs = [
  { to: '/faculty/dashboard', icon: 'home', label: 'Home' },
  { to: '/faculty/attendance', icon: 'calendar_today', label: 'Attendance' },
  { to: '/ai-insights', icon: 'analytics', label: 'AI Insights' },
  { to: '/faculty/profile', icon: 'person', label: 'Profile' },
];

const BottomNav = () => {
  const { isAdmin } = useAuth();
  const tabs = isAdmin ? adminTabs : facultyTabs;

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-2 md:hidden bg-surface border-t border-outline-variant shadow-lg">
      {tabs.map(({ to, icon, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            isActive
              ? 'flex flex-col items-center justify-center bg-primary-container text-on-primary-container rounded-xl px-3 py-1 transition-all'
              : 'flex flex-col items-center justify-center text-on-surface-variant hover:text-primary transition-all'
          }
        >
          {({ isActive }) => (
            <>
              <span
                className="material-symbols-outlined text-[22px]"
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
              >
                {icon}
              </span>
              <span className="text-label-sm font-label-sm mt-0.5">{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
};

export default BottomNav;
