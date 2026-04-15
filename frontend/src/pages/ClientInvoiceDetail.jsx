import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  FileText, IndianRupee, Clock, CheckCircle, AlertCircle,
  CreditCard, ChevronLeft, Loader2, Calendar, User, Zap
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

function DetailRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500 font-medium">{label}</span>
      <span className="text-sm font-bold text-gray-900">{value}</span>
    </div>
  );
}

export default function ClientInvoiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => { fetchInvoice(); }, [id]);

  const fetchInvoice = async () => {
    try {
      const res = await api.get('/client/invoices');
      const found = res.data.find(i => i._id === id);
      if (found) setInvoice(found);
      else toast.error('Invoice not found');
    } catch {
      toast.error('Failed to load invoice');
    } finally {
      setLoading(false);
    }
  };

  const loadRazorpay = () => new Promise(resolve => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

  const handlePayment = async () => {
    setPaying(true);
    try {
      const loaded = await loadRazorpay();
      if (!loaded) { toast.error('Payment gateway failed to load.'); return; }

      const orderRes = await api.post('/create-order', {
        invoiceId: invoice._id,
        amount: invoice.totalAmount,
      });
      const { id: order_id, amount, currency } = orderRes.data;

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY || 'rzp_test_mock',
        amount: amount.toString(),
        currency: currency || 'INR',
        name: 'Tracklify',
        description: `Invoice #${invoice._id.substring(0, 8).toUpperCase()}`,
        order_id,
        handler: async (response) => {
          try {
            const verify = await api.post('/verify-payment', {
              ...response,
              invoiceId: invoice._id,
            });
            if (verify.data.message?.includes('verified')) {
              toast.success('Payment successful! 🎉');
              fetchInvoice();
            } else {
              toast.error('Payment verification failed.');
            }
          } catch {
            toast.error('Verification failed. Contact support.');
          }
        },
        prefill: { name: 'Client', email: 'client@example.com', contact: '9999999999' },
        theme: { color: '#4f46e5' },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', () => toast.error('Payment failed or cancelled.'));
      rzp.open();
    } catch {
      toast.error('Could not initiate payment. Please try again.');
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-primary-500" size={32} />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="text-center py-20">
        <FileText size={48} className="mx-auto mb-4 text-gray-300" />
        <h2 className="text-xl font-bold text-gray-700">Invoice not found</h2>
        <button onClick={() => navigate(-1)} className="btn-secondary mt-4">Go Back</button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors group"
      >
        <ChevronLeft size={18} className="group-hover:-translate-x-0.5 transition-transform" />
        Back to Invoices
      </button>

      {/* ── Invoice Card ── */}
      <div className="card-flat overflow-hidden">
        {/* Header gradient */}
        <div className="bg-gradient-to-br from-primary-600 to-indigo-700 p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-white/5 -translate-y-12 translate-x-12" />
          <div className="relative z-10">
            <div className="flex items-start justify-between mb-6">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <FileText size={24} className="text-white" />
              </div>
              <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold backdrop-blur-sm ${
                invoice.status === 'PAID'
                  ? 'bg-emerald-500/30 text-emerald-100 border border-emerald-400/30'
                  : 'bg-red-500/30 text-red-100 border border-red-400/30'
              }`}>
                {invoice.status === 'PAID' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                {invoice.status}
              </span>
            </div>
            <p className="text-primary-200 text-xs font-bold uppercase tracking-widest mb-1">Invoice</p>
            <h1 className="text-2xl font-black text-white">
              #{invoice._id.substring(0, 8).toUpperCase()}
            </h1>
          </div>
        </div>

        {/* Body */}
        <div className="p-7 space-y-6">
          {/* Details */}
          <div>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Details</h2>
            <div className="bg-gray-50 rounded-2xl px-5 border border-gray-100">
              <DetailRow
                label={<span className="flex items-center gap-1.5"><Calendar size={14} />Date</span>}
                value={new Date(invoice.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              />
              <DetailRow
                label={<span className="flex items-center gap-1.5"><User size={14} />Project ID</span>}
                value={<span className="font-mono text-xs bg-gray-200 px-2 py-0.5 rounded">{String(invoice.projectId).substring(0, 16)}...</span>}
              />
            </div>
          </div>

          {/* Billing breakdown */}
          <div>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Billing Breakdown</h2>
            <div className="bg-gray-50 rounded-2xl px-5 border border-gray-100">
              <DetailRow
                label={<span className="flex items-center gap-1.5"><Clock size={14} />Total Hours</span>}
                value={`${(invoice.totalHours || 0).toFixed(2)} hrs`}
              />
              <DetailRow
                label={<span className="flex items-center gap-1.5"><IndianRupee size={14} />Hourly Rate</span>}
                value={`₹${(invoice.hourlyRate || 0).toFixed(2)} / hr`}
              />
            </div>
          </div>

          {/* Total */}
          <div className="bg-gradient-to-r from-primary-50 to-indigo-50 border border-primary-100 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-0.5">Total Amount Due</p>
              <p className="text-xs text-gray-400">Including all billable hours</p>
            </div>
            <p className="text-4xl font-black text-primary-700">
              ₹{(invoice.totalAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}
            </p>
          </div>

          {/* Pay button */}
          {invoice.status === 'UNPAID' && (
            <button
              onClick={handlePayment}
              disabled={paying}
              className="w-full btn-primary py-4 text-base shadow-lg shadow-primary-500/30 group"
            >
              {paying ? (
                <><Loader2 className="animate-spin" size={20} /> Processing...</>
              ) : (
                <><CreditCard size={20} /> Pay ₹{(invoice.totalAmount || 0).toLocaleString('en-IN')} via Razorpay</>
              )}
            </button>
          )}

          {invoice.status === 'PAID' && (
            <div className="flex items-center justify-center gap-2 py-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 font-bold">
              <CheckCircle size={20} />
              This invoice has been paid — Thank you!
            </div>
          )}
        </div>
      </div>

      {/* Tip */}
      <div className="text-center text-xs text-gray-400 font-medium">
        Payments are secured by{' '}
        <span className="text-gray-600 font-bold">Razorpay</span> with bank-grade encryption.
      </div>
    </div>
  );
}
