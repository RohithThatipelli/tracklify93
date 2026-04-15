import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, Download, User, Clock, IndianRupee, Plus, 
  CheckCircle, AlertCircle, Loader2, CreditCard, 
  RefreshCw, TrendingUp, Calendar
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const StatusBadge = ({ status }) => (
  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ring-1 ring-inset ${
    status === 'PAID'
      ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
      : 'bg-red-50 text-red-700 ring-red-600/20'
  }`}>
    {status === 'PAID' ? <CheckCircle size={12} /> : <AlertCircle size={12} />}
    {status}
  </span>
);

export default function Invoices() {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(null); // invoiceId being paid
  const [downloading, setDownloading] = useState(null);

  const isClient = localStorage.getItem('role') === 'client';

  useEffect(() => {
    fetchInvoices();
    // Load Razorpay script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => { if (document.body.contains(script)) document.body.removeChild(script); };
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const endpoint = isClient ? '/client/invoices' : '/freelancer/invoices';
      const res = await api.get(endpoint);
      setInvoices(res.data);
    } catch {
      toast.error('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (id) => {
    setDownloading(id);
    const toastId = toast.loading('Preparing invoice PDF...');
    try {
      const response = await api.get(`/invoice/${id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${id.substring(0, 8)}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      toast.success('Invoice downloaded!', { id: toastId });
    } catch {
      toast.error('Failed to download PDF', { id: toastId });
    } finally {
      setDownloading(null);
    }
  };

  const handlePay = async (invoiceId) => {
    if (!window.Razorpay) return toast.error('Payment gateway not loaded. Are you online?');
    if (paying) return;
    setPaying(invoiceId);
    const toastId = toast.loading('Initiating secure payment...');
    try {
      const res = await api.post('/create-order', { invoiceId });
      const order = res.data;
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY || 'rzp_test_mock',
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'Tracklify',
        description: 'Invoice Payment',
        order_id: order.id,
        handler: async (response) => {
          toast.loading('Verifying payment...', { id: toastId });
          try {
            const verify = await api.post('/verify-payment', response);
            if (verify.data.success) {
              toast.success('Payment successful! 🎉', { id: toastId });
              fetchInvoices();
            } else {
              toast.error('Payment verification failed.', { id: toastId });
            }
          } catch {
            toast.error('Verification failed. Contact support.', { id: toastId });
          }
        },
        prefill: { name: 'Client', email: 'client@example.com' },
        theme: { color: '#4f46e5' },
      };
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', () => toast.error('Payment failed or cancelled.', { id: toastId }));
      toast.dismiss(toastId);
      rzp.open();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to initiate payment', { id: toastId });
    } finally {
      setPaying(null);
    }
  };

  const toggleStatus = (id) => {
    setInvoices(prev => prev.map(inv => {
      if ((inv._id || inv.id) === id) {
        const next = inv.status === 'PAID' ? 'UNPAID' : 'PAID';
        toast.success(next === 'PAID' ? 'Marked as Paid ✓' : 'Reverted to Unpaid');
        return { ...inv, status: next };
      }
      return inv;
    }));
  };

  // Summary stats
  const totalAmount = invoices.reduce((s, i) => s + (i.totalAmount || 0), 0);
  const paidAmount = invoices.filter(i => i.status === 'PAID').reduce((s, i) => s + (i.totalAmount || 0), 0);
  const unpaidAmount = totalAmount - paidAmount;

  return (
    <div className="space-y-7 animate-fade-in">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <FileText size={22} className="text-primary-600" /> Billing & Invoices
          </h1>
          <p className="page-subtitle">Generate, download and track your invoice payments.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchInvoices}
            disabled={loading}
            className="btn-secondary"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          {!isClient && (
            <button
              onClick={() => navigate('/invoices/new')}
              className="btn-primary shadow-md shadow-primary-500/25"
            >
              <Plus size={16} /> Generate Invoice
            </button>
          )}
        </div>
      </div>

      {/* ── Summary Cards ── */}
      {!loading && invoices.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Total Invoiced', value: totalAmount, icon: TrendingUp, color: 'text-primary-600', bg: 'bg-primary-50' },
            { label: 'Paid', value: paidAmount, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'Outstanding', value: unpaidAmount, icon: AlertCircle, color: 'text-rose-600', bg: 'bg-rose-50' },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="stat-card flex items-center gap-4">
              <div className={`p-3 rounded-xl ${bg} ${color}`}><Icon size={20} /></div>
              <div>
                <p className="text-2xl font-black text-gray-900">₹{value.toLocaleString('en-IN', { minimumFractionDigits: 0 })}</p>
                <p className="text-xs font-semibold text-gray-500 mt-0.5">{label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Invoices Grid ── */}
      {loading ? (
        <div className="flex justify-center items-center h-48 card-flat">
          <Loader2 className="animate-spin text-primary-500" size={32} />
        </div>
      ) : invoices.length === 0 ? (
        <div className="card-flat p-16 flex flex-col items-center text-center">
          <div className="empty-icon bg-primary-50 w-20 h-20 rounded-2xl mx-auto">
            <FileText size={32} className="text-primary-300" />
          </div>
          <h3 className="text-base font-bold text-gray-700 mt-5">No invoices yet</h3>
          <p className="text-sm text-gray-400 mt-1 max-w-xs">
            {isClient ? 'Your invoices from freelancers will appear here.' : 'Generate your first invoice to get started.'}
          </p>
          {!isClient && (
            <button onClick={() => navigate('/invoices/new')} className="btn-primary mt-6 shadow-md shadow-primary-500/25">
              <Plus size={16} /> Generate First Invoice
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {invoices.map(inv => {
            const id = inv._id || inv.id;
            return (
              <div key={id} className="card flex flex-col group">
                {/* Card header */}
                <div className="p-5 border-b border-gray-50">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-2.5 bg-primary-50 text-primary-600 rounded-xl group-hover:bg-primary-100 transition-colors">
                      <FileText size={18} />
                    </div>
                    {isClient ? (
                      <StatusBadge status={inv.status} />
                    ) : (
                      <button onClick={() => toggleStatus(id)} title="Toggle status">
                        <StatusBadge status={inv.status} />
                      </button>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-gray-900 line-clamp-1 mt-3">
                    {inv.projectId?.projectTitle || 'Unnamed Project'}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5 font-medium">
                    <User size={12} /> {inv.clientEmail || inv.clientId?.email || 'Unknown Client'}
                  </p>
                  <p className="text-xs text-gray-400 mt-1 flex items-center gap-1.5">
                    <Calendar size={11} /> {new Date(inv.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>

                {/* Stats */}
                <div className="p-4 grid grid-cols-2 gap-3 flex-1">
                  <div className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100">
                    <p className="text-xs font-bold text-gray-400 uppercase flex items-center justify-center gap-1 mb-1">
                      <Clock size={11} /> Hours
                    </p>
                    <p className="text-lg font-black text-gray-900">{(inv.totalHours || 0).toFixed(1)}h</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100">
                    <p className="text-xs font-bold text-gray-400 uppercase flex items-center justify-center gap-1 mb-1">
                      <IndianRupee size={11} /> Rate
                    </p>
                    <p className="text-lg font-black text-gray-900">₹{inv.hourlyRate || 0}/hr</p>
                  </div>
                  <div className="col-span-2 bg-gradient-to-r from-primary-50 to-indigo-50 rounded-xl p-4 border border-primary-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-primary-700 uppercase tracking-wide">Total Due</span>
                    <span className="text-2xl font-black text-primary-900">
                      ₹{(inv.totalAmount || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="p-4 border-t border-gray-50 bg-gray-50/50 flex gap-2">
                  {isClient && inv.status === 'UNPAID' && (
                    <button
                      onClick={() => handlePay(id)}
                      disabled={paying === id}
                      className="flex-1 btn-primary bg-indigo-600 hover:bg-indigo-700 text-xs py-2 shadow-sm shadow-indigo-500/25"
                    >
                      {paying === id ? <Loader2 className="animate-spin" size={14} /> : <CreditCard size={14} />}
                      Pay Now
                    </button>
                  )}
                  <button
                    onClick={() => handleDownload(id)}
                    disabled={downloading === id}
                    className="flex-1 btn-secondary text-xs py-2"
                  >
                    {downloading === id ? <Loader2 className="animate-spin" size={14} /> : <Download size={14} />}
                    PDF
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
