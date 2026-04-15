import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Briefcase, Clock, FileText, 
  Users, Plus, TrendingUp, ChevronRight
} from 'lucide-react';

const freelancerLinks = [
  { name: 'Dashboard',     to: '/dashboard',    icon: LayoutDashboard, },
  { name: 'Projects',      to: '/projects',     icon: Briefcase,       },
  { name: 'Time Tracking', to: '/time',         icon: Clock,           },
  { name: 'Invoices',      to: '/invoices',     icon: FileText,        },
];

const clientLinks = [
  { name: 'Dashboard',        to: '/client-dashboard', icon: LayoutDashboard, },
  { name: 'Find Freelancers', to: '/freelancers',      icon: Users,           },
  { name: 'My Invoices',      to: '/client-invoices',  icon: FileText,        },
];

export default function Sidebar({ onClose }) {
  const role = localStorage.getItem('role') || 'freelancer';
  const links = role === 'client' ? clientLinks : freelancerLinks;
  const location = useLocation();

  return (
    <aside className="w-64 bg-white flex flex-col h-full border-r border-gray-100">
      {/* ── Section label ── */}
      <div className="px-5 pt-6 pb-3">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
          {role === 'client' ? 'Client Portal' : 'Freelancer Hub'}
        </p>
      </div>

      {/* ── Nav links ── */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.to;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onClose}
              className={({ isActive }) =>
                isActive
                  ? 'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-primary-600 text-white shadow-sm shadow-primary-600/25 transition-all duration-200'
                  : 'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-all duration-200 group'
              }
            >
              <Icon size={18} className={isActive ? '' : 'group-hover:scale-110 transition-transform duration-200'} />
              <span className="flex-1">{link.name}</span>
              {!isActive && (
                <ChevronRight size={14} className="opacity-0 group-hover:opacity-40 transition-opacity" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* ── Quick Action ── */}
      {role === 'freelancer' && (
        <div className="p-4 mt-auto">
          <div className="bg-gradient-to-br from-primary-50 to-indigo-50 rounded-2xl p-4 border border-primary-100">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp size={16} className="text-primary-600" />
              <p className="text-xs font-bold text-primary-700">Quick Log</p>
            </div>
            <p className="text-xs text-gray-500 mb-3 leading-relaxed">
              Track billable hours in seconds.
            </p>
            <NavLink
              to="/time"
              onClick={onClose}
              className="flex items-center gap-1.5 justify-center w-full bg-primary-600 text-white text-xs font-semibold py-2 rounded-lg hover:bg-primary-700 transition-colors shadow-sm shadow-primary-500/30"
            >
              <Plus size={13} /> Log Time
            </NavLink>
          </div>
        </div>
      )}

      {role === 'client' && (
        <div className="p-4 mt-auto">
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-4 border border-emerald-100">
            <div className="flex items-center gap-2 mb-2">
              <Users size={16} className="text-emerald-600" />
              <p className="text-xs font-bold text-emerald-700">Find Talent</p>
            </div>
            <p className="text-xs text-gray-500 mb-3 leading-relaxed">
              Browse and hire top freelancers.
            </p>
            <NavLink
              to="/freelancers"
              onClick={onClose}
              className="flex items-center gap-1.5 justify-center w-full bg-emerald-600 text-white text-xs font-semibold py-2 rounded-lg hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-500/30"
            >
              <Users size={13} /> Browse Talent
            </NavLink>
          </div>
        </div>
      )}
    </aside>
  );
}
