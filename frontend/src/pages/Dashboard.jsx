import React, { useState, useEffect, useCallback } from 'react';
import { 
  IndianRupee, Briefcase, Clock, AlertCircle, Loader2, 
  Bell, Check, X, TrendingUp, Zap, ArrowRight, 
  Calendar, User, ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

function StatCard({ label, value, icon: Icon, color, bg, trend, trendUp }) {
  return (
    <div className="stat-card group">
      {/* Subtle gradient overlay */}
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl ${bg} mix-blend-multiply`} />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className={`inline-flex items-center justify-center p-3 rounded-xl ${bg} ${color}`}>
            <Icon size={22} />
          </div>
          {trend && (
            <span className={`text-xs font-bold px-2 py-1 rounded-full ${
              trendUp ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'
            }`}>
              {trend}
            </span>
          )}
        </div>
        <div>
          <p className="text-3xl font-black text-gray-900 tracking-tight">{value}</p>
          <p className="text-sm font-medium text-gray-500 mt-1">{label}</p>
        </div>
      </div>
    </div>
  );
}

function ProjectInvitationCard({ project, onAccept, onReject }) {
  const [accepting, setAccepting] = useState(false);
  const [rejecting, setRejecting] = useState(false);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-amber-50/80 rounded-xl border border-amber-100 gap-4 hover:bg-amber-50 transition-colors">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <p className="text-sm font-bold text-gray-900 truncate">{project.projectTitle}</p>
        </div>
        <p className="text-xs text-gray-500 font-medium flex items-center gap-1.5">
          <User size={12} />
          From: {project.clientId?.email || 'Unknown Client'}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={async () => { setAccepting(true); await onAccept(project._id); setAccepting(false); }}
          disabled={accepting || rejecting}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50"
        >
          {accepting ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
          Accept
        </button>
        <button
          onClick={async () => { setRejecting(true); await onReject(project._id); setRejecting(false); }}
          disabled={accepting || rejecting}
          className="flex items-center gap-1.5 px-4 py-2 bg-white border border-red-200 text-red-600 text-xs font-bold rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
        >
          {rejecting ? <Loader2 size={14} className="animate-spin" /> : <X size={14} />}
          Reject
        </button>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [projRes, notifRes] = await Promise.all([
        api.get('/project/freelancer/projects'),
        api.get('/notifications')
      ]);
      setProjects(projRes.data);
      setNotifications(notifRes.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAccept = async (id) => {
    try {
      await api.patch(`/project/${id}/accept`);
      toast.success('Project accepted!');
      fetchData();
    } catch { toast.error('Failed to accept project.'); }
  };

  const handleReject = async (id) => {
    try {
      await api.patch(`/project/${id}/reject`);
      toast.success('Project rejected.');
      fetchData();
    } catch { toast.error('Failed to reject project.'); }
  };

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) { console.error(err); }
  };

  const pendingProjects = projects.filter(p => p.status === 'pending');
  const activeProjects = projects.filter(p => p.status === 'active');
  const unreadNotifs = notifications.filter(n => !n.isRead);

  const stats = [
    {
      label: 'Total Earnings',
      value: '₹12,450',
      icon: IndianRupee,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      trend: '+14%',
      trendUp: true,
    },
    {
      label: 'Active Projects',
      value: loading ? '—' : activeProjects.length,
      icon: Briefcase,
      color: 'text-primary-600',
      bg: 'bg-primary-50',
      trend: activeProjects.length > 0 ? `${activeProjects.length} live` : 'None',
      trendUp: activeProjects.length > 0,
    },
    {
      label: 'Pending Invites',
      value: loading ? '—' : pendingProjects.length,
      icon: AlertCircle,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      trend: pendingProjects.length > 0 ? 'Action needed' : 'All clear',
      trendUp: false,
    },
    {
      label: 'Hours This Month',
      value: '164h',
      icon: Clock,
      color: 'text-violet-600',
      bg: 'bg-violet-50',
      trend: '+5%',
      trendUp: true,
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Zap size={24} className="text-primary-600" />
            Freelancer Dashboard
          </h1>
          <p className="page-subtitle">Manage your projects, invitations and track your earnings.</p>
        </div>
        <div className="relative flex-shrink-0">
          <button className="relative p-2.5 bg-white border border-gray-200 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition-colors shadow-sm">
            <Bell size={20} />
            {unreadNotifs.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center ring-2 ring-white">
                {unreadNotifs.length > 9 ? '9+' : unreadNotifs.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ── Stats Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

      {/* ── Main Content ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Pending invitations */}
          {!loading && pendingProjects.length > 0 && (
            <div className="card-flat p-6 border-l-4 border-amber-500 animate-slide-up">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle size={18} className="text-amber-500" />
                <h2 className="text-base font-bold text-gray-900">
                  Action Required — Project Invitations
                </h2>
                <span className="ml-auto badge-orange">{pendingProjects.length} pending</span>
              </div>
              <div className="space-y-3">
                {pendingProjects.map(proj => (
                  <ProjectInvitationCard
                    key={proj._id}
                    project={proj}
                    onAccept={handleAccept}
                    onReject={handleReject}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Active Projects */}
          <div className="card-flat">
            <div className="p-5 border-b border-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Briefcase size={18} className="text-primary-500" />
                <h2 className="text-base font-bold text-gray-900">Active Projects</h2>
              </div>
              <Link to="/projects" className="text-xs text-primary-600 font-semibold hover:underline flex items-center gap-1">
                View all <ChevronRight size={14} />
              </Link>
            </div>

            <div className="divide-y divide-gray-50">
              {loading ? (
                <div className="p-8 flex justify-center">
                  <Loader2 className="animate-spin text-primary-500" size={28} />
                </div>
              ) : activeProjects.length === 0 ? (
                <div className="p-10 text-center">
                  <div className="empty-icon bg-gray-50">
                    <Briefcase size={28} className="text-gray-300" />
                  </div>
                  <p className="text-sm font-semibold text-gray-500">No active projects</p>
                  <p className="text-xs text-gray-400 mt-1">Accept an invitation to get started.</p>
                </div>
              ) : (
                activeProjects.map(project => (
                  <div key={project._id} className="p-4 flex items-center justify-between hover:bg-gray-50/60 transition-colors group">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                        <Briefcase size={16} className="text-primary-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{project.projectTitle}</p>
                        <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                          <User size={11} /> {project.clientId?.email || 'Unknown Client'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {project.hourlyRate && (
                        <span className="text-xs text-gray-500 font-medium">₹{project.hourlyRate}/hr</span>
                      )}
                      <span className="badge-green">Active</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link to="/time" className="card p-5 flex items-center gap-4 group cursor-pointer no-underline bg-gradient-to-br from-violet-50 to-white border-violet-100">
              <div className="p-3 bg-violet-100 rounded-xl text-violet-600 group-hover:bg-violet-200 transition-colors">
                <Clock size={22} />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Log Time Now</p>
                <p className="text-xs text-gray-500 mt-0.5">Track your billable hours</p>
              </div>
              <ArrowRight size={16} className="ml-auto text-gray-400 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link to="/invoices/new" className="card p-5 flex items-center gap-4 group cursor-pointer no-underline bg-gradient-to-br from-emerald-50 to-white border-emerald-100">
              <div className="p-3 bg-emerald-100 rounded-xl text-emerald-600 group-hover:bg-emerald-200 transition-colors">
                <TrendingUp size={22} />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Generate Invoice</p>
                <p className="text-xs text-gray-500 mt-0.5">Bill your client instantly</p>
              </div>
              <ArrowRight size={16} className="ml-auto text-gray-400 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Right column (1/3) — Notifications */}
        <div className="lg:col-span-1">
          <div className="card-flat h-full flex flex-col">
            <div className="p-5 border-b border-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell size={18} className="text-primary-500" />
                <h2 className="text-base font-bold text-gray-900">Notifications</h2>
              </div>
              {unreadNotifs.length > 0 && (
                <span className="badge-blue">{unreadNotifs.length} new</span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-gray-50 max-h-[520px]">
              {notifications.length === 0 ? (
                <div className="p-8 text-center">
                  <Bell size={32} className="mx-auto mb-3 text-gray-200" />
                  <p className="text-sm font-semibold text-gray-500">All caught up!</p>
                  <p className="text-xs text-gray-400 mt-1">No notifications yet.</p>
                </div>
              ) : (
                notifications.slice(0, 12).map(n => (
                  <div
                    key={n._id}
                    onClick={() => !n.isRead && markRead(n._id)}
                    className={`p-4 transition-all ${
                      n.isRead
                        ? 'bg-white cursor-default'
                        : 'bg-primary-50/60 cursor-pointer hover:bg-primary-50'
                    }`}
                  >
                    <div className="flex gap-3">
                      {!n.isRead && (
                        <div className="w-2 h-2 rounded-full bg-primary-500 mt-1.5 flex-shrink-0 animate-pulse" />
                      )}
                      <div className={n.isRead ? 'pl-5' : ''}>
                        <p className={`text-sm leading-relaxed ${n.isRead ? 'text-gray-500' : 'text-gray-800 font-medium'}`}>
                          {n.message}
                        </p>
                        <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1">
                          <Calendar size={11} />
                          {new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
