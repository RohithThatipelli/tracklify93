import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  LogOut, LayoutDashboard, Bell, ChevronDown, 
  User, Settings, Menu, X, Zap
} from 'lucide-react';

export default function Navbar({ onMenuToggle, menuOpen }) {
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const profileRef = useRef(null);
  const notifRef = useRef(null);
  
  const role = localStorage.getItem('role') || 'freelancer';
  const userId = localStorage.getItem('userId');

  // Generate avatar color from userId
  const avatarColors = [
    'from-violet-500 to-purple-600',
    'from-blue-500 to-cyan-600',
    'from-emerald-500 to-teal-600',
    'from-orange-500 to-amber-600',
    'from-pink-500 to-rose-600',
  ];
  const colorIndex = userId ? (parseInt(userId.charCodeAt(0), 16) % avatarColors.length) : 0;
  const avatarColor = avatarColors[colorIndex];
  const initials = role === 'freelancer' ? 'FL' : 'CL';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    navigate('/');
  };

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const dashboardLink = role === 'client' ? '/client-dashboard' : '/dashboard';

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
      <div className="h-16 px-4 sm:px-6 flex items-center justify-between gap-4 max-w-screen-2xl mx-auto">
        
        {/* ── Left: Logo + Mobile Menu ── */}
        <div className="flex items-center gap-3">
          {/* Mobile hamburger */}
          <button
            onClick={onMenuToggle}
            className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          
          <Link to={dashboardLink} className="flex items-center gap-2.5 group">
            <div className="bg-gradient-to-br from-primary-500 to-primary-700 text-white p-2 rounded-xl shadow-sm shadow-primary-500/30 group-hover:shadow-primary-500/50 transition-shadow">
              <Zap size={18} className="fill-white" />
            </div>
            <div className="hidden sm:block">
              <span className="font-black text-lg tracking-tight text-gray-900">Track</span>
              <span className="font-black text-lg tracking-tight text-primary-600">lify</span>
            </div>
          </Link>
        </div>

        {/* ── Right: notifications + profile ── */}
        <div className="flex items-center gap-2">
          {/* Notification Bell – simple */}
          <div ref={notifRef} className="relative">
            <button
              onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
              className="relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary-500 rounded-full ring-2 ring-white animate-pulse-slow"></span>
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden animate-slide-up z-50">
                <div className="p-4 border-b border-gray-50 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-gray-900">Notifications</h3>
                  <span className="badge-blue">New</span>
                </div>
                <div className="p-4 text-sm text-gray-500 text-center py-8">
                  <Bell size={32} className="mx-auto mb-2 text-gray-300" />
                  <p className="font-medium text-gray-600">You're all caught up!</p>
                  <p className="text-xs mt-1">No new notifications.</p>
                </div>
              </div>
            )}
          </div>

          {/* Profile dropdown */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
              className="flex items-center gap-2.5 p-1.5 pl-2 pr-2.5 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <div className={`avatar-md bg-gradient-to-br ${avatarColor}`}>
                <span className="text-xs font-bold">{initials}</span>
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-gray-900 capitalize">{role}</p>
                <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">
                  {role === 'client' ? 'Client Account' : 'Freelancer'}
                </p>
              </div>
              <ChevronDown
                size={14}
                className={`text-gray-400 hidden sm:block transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-14 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden animate-slide-up z-50">
                {/* Header */}
                <div className="p-4 bg-gradient-to-br from-primary-50 to-white border-b border-gray-50">
                  <div className="flex items-center gap-3">
                    <div className={`avatar-md bg-gradient-to-br ${avatarColor}`}>
                      <span className="text-xs font-bold">{initials}</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900 capitalize">{role}</p>
                      <p className="text-xs text-gray-500 font-medium">ID: {userId?.substring(0, 8)}…</p>
                    </div>
                  </div>
                </div>
                
                {/* Menu */}
                <div className="p-2">
                  <Link
                    to={dashboardLink}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-xl transition-colors"
                  >
                    <LayoutDashboard size={16} className="text-gray-400" /> Dashboard
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-xl transition-colors"
                  >
                    <Settings size={16} className="text-gray-400" /> Settings
                  </Link>
                </div>
                
                <div className="p-2 border-t border-gray-50">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
