import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { facultyService } from '../../services/facultyService';
import Sidebar from './Sidebar';
import AIChatWidget from '../shared/AIChatWidget';

const TopBar = ({ title, onMenuClick }) => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (isAdmin) {
      facultyService.getAll({ status: 'pending' })
        .then(res => {
          setPendingCount(res.data.faculty?.length || 0);
        })
        .catch(console.error);
    }
  }, [isAdmin]);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-surface border-b border-outline-variant h-16 flex items-center justify-between px-4 md:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="md:hidden p-2 rounded-full hover:bg-surface-container-low text-on-surface-variant transition-colors"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
        <h1 className="text-headline-sm font-headline-sm text-on-surface">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        {/* System status badge */}
        <div className="hidden sm:flex items-center px-3 py-1.5 bg-surface-container-low rounded-full text-label-sm text-secondary font-bold">
          <span className="w-2 h-2 rounded-full bg-secondary mr-2 animate-pulse2" />
          LIVE
        </div>

        {/* AI Chat Widget */}
        <AIChatWidget />

        {/* Notifications */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-full hover:bg-surface-container-low text-on-surface-variant transition-colors relative"
          >
            <span className="material-symbols-outlined">notifications</span>
            {pendingCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full" />
            )}
          </button>
          
          {showNotifications && (
            <div className="absolute right-0 top-12 w-72 bg-white border border-outline-variant rounded-xl shadow-lg z-50 overflow-hidden animate-fadeIn">
              <div className="px-4 py-3 border-b border-outline-variant bg-surface-container-low flex justify-between items-center">
                <p className="text-label-md font-bold text-on-surface">Notifications</p>
                {pendingCount > 0 && (
                  <span className="bg-error text-white text-[10px] px-2 py-0.5 rounded-full">{pendingCount} New</span>
                )}
              </div>
              <div className="py-2 max-h-80 overflow-y-auto">
                {pendingCount > 0 ? (
                  <button 
                    onClick={() => { setShowNotifications(false); navigate('/admin/faculty'); }}
                    className="w-full px-4 py-3 text-left hover:bg-surface-container-low flex items-start gap-3 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-sm">person_add</span>
                    </div>
                    <div>
                      <p className="text-body-sm font-bold text-on-surface">Pending Faculty Approvals</p>
                      <p className="text-body-sm text-on-surface-variant">You have {pendingCount} new faculty request(s) awaiting your approval.</p>
                    </div>
                  </button>
                ) : (
                  <div className="px-4 py-6 text-center">
                    <span className="material-symbols-outlined text-4xl text-outline-variant mb-2">notifications_paused</span>
                    <p className="text-body-sm text-on-surface-variant">No new notifications</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* User avatar dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="w-9 h-9 rounded-full bg-primary text-on-primary font-bold text-sm flex items-center justify-center hover:ring-2 hover:ring-primary/30 transition-all"
          >
            {getInitials(user?.name)}
          </button>

          {showDropdown && (
            <div className="absolute right-0 top-12 w-56 bg-white border border-outline-variant rounded-xl shadow-lg z-50 overflow-hidden animate-fadeIn">
              <div className="px-4 py-3 border-b border-outline-variant bg-surface-container-low">
                <p className="text-label-md font-bold text-on-surface">{user?.name}</p>
                <p className="text-label-sm text-on-surface-variant">{user?.email}</p>
              </div>
              <div className="py-1">
                <button
                  onClick={() => { setShowDropdown(false); navigate(isAdmin ? '/admin/dashboard' : '/faculty/profile'); }}
                  className="w-full px-4 py-2.5 text-left text-body-sm text-on-surface hover:bg-surface-container-low flex items-center gap-3"
                >
                  <span className="material-symbols-outlined text-[18px]">person</span>
                  Profile
                </button>
                <button
                  onClick={() => { setShowDropdown(false); handleLogout(); }}
                  className="w-full px-4 py-2.5 text-left text-body-sm text-error hover:bg-error/5 flex items-center gap-3"
                >
                  <span className="material-symbols-outlined text-[18px]">logout</span>
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Overlay to close dropdown */}
      {(showDropdown || showNotifications) && (
        <div className="fixed inset-0 z-40" onClick={() => { setShowDropdown(false); setShowNotifications(false); }} />
      )}
    </header>
  );
};

export default TopBar;
