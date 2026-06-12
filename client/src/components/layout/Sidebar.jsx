import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const adminLinks = [
  { to: '/admin/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { to: '/admin/faculty', icon: 'supervisor_account', label: 'Faculty Management' },
  { to: '/admin/students', icon: 'group', label: 'Student Management' },
  { to: '/faculty/attendance', icon: 'event_available', label: 'Attendance' },
  { to: '/ai-insights', icon: 'psychology', label: 'AI Module' },
  { to: '/admin/reports', icon: 'assessment', label: 'Reports' },
];

const facultyLinks = [
  { to: '/faculty/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { to: '/faculty/attendance', icon: 'event_available', label: 'Attendance' },
  { to: '/ai-insights', icon: 'psychology', label: 'AI Insights' },
  { to: '/faculty/profile', icon: 'person', label: 'My Profile' },
];

const Sidebar = ({ mobile = false, onClose }) => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const links = isAdmin ? adminLinks : facultyLinks;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  return (
    <aside className={`flex flex-col h-full py-6 px-4 w-72 bg-surface-container-low border-r border-outline-variant ${mobile ? '' : 'sticky top-0 h-screen'}`}>
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8 px-2">
        <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
          <span className="material-symbols-outlined text-white text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>school</span>
        </div>
        <span className="text-headline-md font-headline-md font-bold text-primary">UniSmart</span>
        {mobile && (
          <button onClick={onClose} className="ml-auto p-2 rounded-full hover:bg-surface-container-high text-on-surface-variant">
            <span className="material-symbols-outlined">close</span>
          </button>
        )}
      </div>

      {/* User Card */}
      <div className="flex items-center gap-3 mb-8 px-3 py-3 bg-surface-container-high rounded-xl">
        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary font-bold text-sm flex-shrink-0">
          {getInitials(user?.name)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-label-md font-bold text-on-surface truncate">{user?.name || 'User'}</p>
          <p className="text-label-sm text-on-surface-variant truncate capitalize">
            {user?.role === 'super_admin' ? 'Super Admin' : 'Faculty'}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {links.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={mobile ? onClose : undefined}
            className={({ isActive }) =>
              isActive ? 'sidebar-link-active' : 'sidebar-link group'
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className="material-symbols-outlined"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
                >
                  {icon}
                </span>
                <span className="text-label-md font-medium">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="mt-4 pt-4 border-t border-outline-variant space-y-1">
        <NavLink
          to={isAdmin ? '/admin/dashboard' : '/faculty/profile'}
          className="sidebar-link"
          onClick={mobile ? onClose : undefined}
        >
          <span className="material-symbols-outlined">settings</span>
          <span className="text-label-md font-medium">Settings</span>
        </NavLink>
        <button
          onClick={handleLogout}
          className="sidebar-link w-full text-left text-error hover:bg-error/10"
        >
          <span className="material-symbols-outlined">logout</span>
          <span className="text-label-md font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
