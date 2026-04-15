import React, { useState, useEffect } from 'react';
import { 
  FileText, IndianRupee, Clock, CheckCircle, AlertCircle,
  ExternalLink, Loader2, Search, Download
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function ClientInvoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL'); // ALL | PAID | UNPAID

  useEffect(() => {
    api.get('/client/invoices')
      .then(res => setInvoices(res.data))
      .catch(() => toast.error('Failed to load invoices'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = invoices.filter(inv => {
    const matchesSearch = inv._id.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'ALL' || inv.status === filter;
    return matchesSearch && matchesFilter;
  });

  const totalDue = invoices.filter(i => i.status === 'UNPAID').reduce((s, i) => s + (i.totalAmount || 0), 0);
  const totalPaid = invoices.filter(i => i.status === 'PAID').reduce((s, i) => s + (i.totalAmount || 0), 0);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-primary-500" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-7 animate-fade-in">
      {/* ── Header ── */}
      <div>
        <h1 className="page-title flex items-center gap-2">
          <FileText size={22} className="text-primary-600" /> My Invoices
        </h1>
        <p className="page-subtitle">Review and pay invoices from your freelancers.</p>
      </div>

      {/* ── Summary ── */}
      {invoices.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Total Invoices', value: invoices.length, color: 'text-primary-600', bg: 'bg-primary-50', icon: FileText },
            { label: 'Total Paid', value: `₹${totalPaid.toLocaleString('en-IN')}`, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle },
            { label: 'Outstanding', value: `₹${totalDue.toLocaleString('en-IN')}`, color: 'text-rose-600', bg: 'bg-rose-50', icon: AlertCircle },
          ].map(({ label, value, color, bg, icon: Icon }) => (
            <div key={label} className="stat-card flex items-center gap-4">
              <div className={`p-3 rounded-xl ${bg} ${color}`}><Icon size={20} /></div>
              <div>
                <p className={`text-2xl font-black ${color}`}>{value}</p>
                <p className="text-xs font-semibold text-gray-400 mt-0.5">{label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Search + Filter ── */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search size={16} />
          </div>
          <input
            type="text"
            placeholder="Search by invoice ID..."
            className="input-field pl-10"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['ALL', 'PAID', 'UNPAID'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                filter === f
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* ── Table ── */}
      <div className="card-flat overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-14 text-center">
            <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FileText size={24} className="text-gray-300" />
            </div>
            <p className="text-sm font-bold text-gray-500">No invoices found</p>
            <p className="text-xs text-gray-400 mt-1">
              {filter !== 'ALL' ? `No ${filter.toLowerCase()} invoices.` : 'Your freelancers have not generated any invoices yet.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="table-header">Invoice ID</th>
                  <th className="table-header">Date</th>
                  <th className="table-header">Hours</th>
                  <th className="table-header">Rate</th>
                  <th className="table-header">Amount</th>
                  <th className="table-header">Status</th>
                  <th className="table-header text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(inv => (
                  <tr key={inv._id} className="table-row group">
                    <td className="table-cell font-bold text-gray-800">
                      <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">
                        #{inv._id.substring(0, 8).toUpperCase()}
                      </span>
                    </td>
                    <td className="table-cell text-gray-500">
                      {new Date(inv.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="table-cell">
                      <span className="flex items-center gap-1 text-gray-700 font-semibold">
                        <Clock size={13} className="text-gray-400" />
                        {(inv.totalHours || 0).toFixed(1)}h
                      </span>
                    </td>
                    <td className="table-cell text-gray-700 font-semibold">
                      ₹{(inv.hourlyRate || 0).toFixed(0)}/hr
                    </td>
                    <td className="table-cell">
                      <span className="flex items-center gap-0.5 font-black text-gray-900 text-base">
                        <IndianRupee size={14} className="text-gray-500" />
                        {(inv.totalAmount || 0).toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td className="table-cell">
                      {inv.status === 'PAID' ? (
                        <span className="badge-green"><CheckCircle size={12} /> Paid</span>
                      ) : (
                        <span className="badge-red"><AlertCircle size={12} /> Unpaid</span>
                      )}
                    </td>
                    <td className="table-cell text-right">
                      <Link
                        to={`/client-invoice/${inv._id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-600 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        View <ExternalLink size={12} />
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
  );
}
