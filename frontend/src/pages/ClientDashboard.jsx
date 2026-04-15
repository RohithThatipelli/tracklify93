import React, { useState, useEffect } from 'react';
import { 
  Users, FileText, IndianRupee, Briefcase, 
  TrendingUp, CheckCircle, Clock, ArrowRight,
  Loader2, Activity, Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

const STATUS_STYLES = {
  active:   'badge-green',
  pending:  'badge-orange',
  rejected: 'badge-red',
  completed:'badge-blue',
};

function StatCard({ name, value, icon: Icon, color, bg }) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between mb-4">
        <div className={`inline-flex p-3 rounded-xl ${bg} ${color}`}>
          <Icon size={22} />
        </div>
      </div>
      <p className="text-3xl font-black text-gray-900 tracking-tight">{value}</p>
      <p className="text-sm font-medium text-gray-500 mt-1">{name}</p>
    </div>
  );
}

export default function ClientDashboard() {
  const [invoices, setInvoices] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [invRes, projRes] = await Promise.all([
        api.get('/client/invoices'),
        api.get('/project/client/projects'),
      ]);
      setInvoices(invRes.data);
      setProjects(projRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const totalDue = invoices.filter(i => i.status === 'UNPAID').reduce((s, i) => s + (i.totalAmount || 0), 0);
  const uniqueFreelancers = new Set(
    projects.filter(p => p.freelancerId && p.status === 'active').map(p => p.freelancerId._id)
  ).size;

  const stats = [
    { name: 'Active Freelancers', value: uniqueFreelancers, icon: Users,       color: 'text-blue-600',   bg: 'bg-blue-50' },
    { name: 'Total Invoices',     value: invoices.length,   icon: FileText,    color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { name: 'Active Projects',    value: projects.length,   icon: Briefcase,   color: 'text-teal-600',   bg: 'bg-teal-50' },
    { name: 'Outstanding',       value: `₹${totalDue.toLocaleString('en-IN', { minimumFractionDigits: 0 })}`, icon: IndianRupee, color: 'text-rose-600', bg: 'bg-rose-50' },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-72">
        <div className="text-center">
          <Loader2 className="animate-spin text-primary-500 mx-auto mb-3" size={36} />
          <p className="text-sm text-gray-500 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 animate-fade-in">
      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Activity size={22} className="text-primary-600" /> Client Dashboard
          </h1>
          <p className="page-subtitle">Overview of your projects, invoices, and freelancer engagements.</p>
        </div>
        <Link to="/freelancers" className="btn-primary shadow-sm shadow-primary-500/25 flex-shrink-0">
          <Plus size={16} /> Hire Freelancer
        </Link>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((s, i) => <StatCard key={i} {...s} />)}
      </div>

      {/* ── Content Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Projects */}
        <div className="card-flat overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase size={16} className="text-primary-500" />
              <h2 className="text-sm font-bold text-gray-900">Project Engagements</h2>
            </div>
            <Link to="/freelancers" className="text-xs text-primary-600 font-semibold hover:underline flex items-center gap-1">
              Find more <ArrowRight size={13} />
            </Link>
          </div>
          <div className="flex-1 divide-y divide-gray-50 overflow-y-auto max-h-72">
            {projects.length === 0 ? (
              <div className="p-10 text-center">
                <Briefcase size={28} className="mx-auto mb-3 text-gray-200" />
                <p className="text-sm font-semibold text-gray-500">No active projects</p>
                <p className="text-xs text-gray-400 mt-1">Hire a freelancer to start a project.</p>
              </div>
            ) : (
              projects.map(p => (
                <div key={p._id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{p.projectTitle}</p>
                    <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                      <Users size={11} /> {p.freelancerId?.email?.split('@')[0] || 'Unassigned'}
                    </p>
                  </div>
                  <span className={`ml-4 flex-shrink-0 ${STATUS_STYLES[p.status] || 'badge-gray'}`}>
                    {p.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Invoices */}
        <div className="card-flat overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText size={16} className="text-indigo-500" />
              <h2 className="text-sm font-bold text-gray-900">Recent Invoices</h2>
            </div>
            <Link to="/client-invoices" className="text-xs text-primary-600 font-semibold hover:underline flex items-center gap-1">
              View all <ArrowRight size={13} />
            </Link>
          </div>

          {invoices.length === 0 ? (
            <div className="p-10 text-center">
              <FileText size={28} className="mx-auto mb-3 text-gray-200" />
              <p className="text-sm font-semibold text-gray-500">No invoices yet</p>
              <p className="text-xs text-gray-400 mt-1">Invoices from your freelancers appear here.</p>
            </div>
          ) : (
            <div className="flex-1 overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="table-header">Invoice</th>
                    <th className="table-header">Status</th>
                    <th className="table-header text-right">Amount</th>
                    <th className="table-header text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {invoices.slice(0, 6).map(inv => (
                    <tr key={inv._id} className="table-row">
                      <td className="table-cell font-semibold text-gray-800">
                        #{inv._id.substring(0, 8).toUpperCase()}
                      </td>
                      <td className="table-cell">
                        <span className={inv.status === 'PAID' 
                          ? 'badge-green' 
                          : 'badge-red'
                        }>
                          {inv.status === 'PAID' ? <CheckCircle size={11} /> : <Clock size={11} />}
                          {inv.status}
                        </span>
                      </td>
                      <td className="table-cell text-right font-bold text-gray-900">
                        ₹{(inv.totalAmount || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="table-cell text-right">
                        <Link
                          to={`/client-invoice/${inv._id}`}
                          className="text-xs font-semibold text-primary-600 hover:underline"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ── Financial Summary ── */}
      {invoices.length > 0 && (
        <div className="card-flat p-6">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp size={18} className="text-primary-500" />
            <h2 className="text-base font-bold text-gray-900">Financial Summary</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { 
                label: 'Total Invoiced', 
                value: invoices.reduce((s, i) => s + (i.totalAmount || 0), 0),
                color: 'text-primary-600'
              },
              { 
                label: 'Total Paid', 
                value: invoices.filter(i => i.status === 'PAID').reduce((s, i) => s + (i.totalAmount || 0), 0),
                color: 'text-emerald-600'
              },
              { 
                label: 'Outstanding', 
                value: totalDue,
                color: 'text-rose-600'
              },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{label}</p>
                <p className={`text-3xl font-black ${color}`}>
                  ₹{value.toLocaleString('en-IN', { minimumFractionDigits: 0 })}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
