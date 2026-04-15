import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Briefcase, Calculator, ArrowRight, FileText, User, 
  ArrowLeft, Loader2, CheckCircle, Clock, IndianRupee,
  Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function InvoiceGenerator() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [preview, setPreview] = useState(null);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/freelancer/projects')
      .then(res => setProjects(res.data))
      .catch(() => toast.error('Failed to load projects'))
      .finally(() => setLoadingProjects(false));
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedProjectId) return toast.error('Please select a project');

    setGenerating(true);
    setPreview(null);
    try {
      const project = projects.find(
        p => String(p._id) === String(selectedProjectId) || String(p.id) === String(selectedProjectId)
      );
      if (!project) throw new Error('Project not found');

      const logsRes = await api.get(`/time/${selectedProjectId}`);
      const logs = logsRes.data || [];

      const totalSeconds = logs.reduce((acc, log) => acc + (log.duration || 0), 0);
      const totalHours = totalSeconds / 3600;
      const hourlyRate = project.hourlyRate || 0;
      const totalAmount = totalHours * hourlyRate;

      setPreview({
        id: project._id || project.id,
        projectTitle: project.projectTitle,
        totalHours: totalHours.toFixed(2),
        hourlyRate: hourlyRate.toFixed(2),
        totalAmount: totalAmount.toFixed(2),
        logCount: logs.length,
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
      });
      toast.success('Invoice preview generated!');
    } catch (err) {
      toast.error(err.message || 'Failed to generate invoice preview');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!preview) return;
    setSaving(true);
    const toastId = toast.loading('Creating invoice...');
    try {
      await api.post('/create-invoice', {
        clientEmail: clientEmail || null,
        projectId: preview.id,
        hours: preview.totalHours,
        rate: preview.hourlyRate,
        amount: preview.totalAmount,
      });
      toast.success('Invoice created successfully!', { id: toastId });
      navigate('/invoices');
    } catch {
      toast.error('Failed to save invoice', { id: toastId });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-7 animate-fade-in">
      {/* ── Header ── */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/invoices')}
          className="p-2 bg-white border border-gray-200 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition-colors shadow-sm"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="page-title">Generate Invoice</h1>
          <p className="page-subtitle">Select a project to auto-calculate billable hours.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 items-start">
        {/* ── Form ── */}
        <div className="card-flat overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-50 flex items-center gap-2 bg-gradient-to-r from-primary-50 to-white">
            <Calculator size={18} className="text-primary-600" />
            <h2 className="text-base font-bold text-gray-900">Invoice Details</h2>
          </div>

          <form onSubmit={handleGenerate} className="p-6 space-y-5">
            {/* Project select */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Project *</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  {loadingProjects ? <Loader2 size={16} className="animate-spin" /> : <Briefcase size={16} />}
                </div>
                <select
                  className="input-field pl-10 appearance-none"
                  value={selectedProjectId}
                  onChange={e => { setSelectedProjectId(e.target.value); setPreview(null); }}
                  disabled={loadingProjects || generating}
                >
                  <option value="">
                    {loadingProjects ? 'Loading projects...' : 'Select active project...'}
                  </option>
                  {projects.map(p => (
                    <option key={p._id || p.id} value={p._id || p.id}>
                      {p.projectTitle} {p.hourlyRate ? `(₹${p.hourlyRate}/hr)` : ''}
                    </option>
                  ))}
                </select>
              </div>
              {projects.length === 0 && !loadingProjects && (
                <p className="text-xs text-amber-600 mt-1.5 font-medium">
                  No active projects found. Create a project first.
                </p>
              )}
            </div>

            {/* Client email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Client Email <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <User size={16} />
                </div>
                <input
                  type="email"
                  className="input-field pl-10"
                  placeholder="client@example.com"
                  value={clientEmail}
                  onChange={e => setClientEmail(e.target.value)}
                  disabled={generating}
                />
              </div>
            </div>

            {/* Info note */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-700">
              <p className="font-semibold mb-0.5">How it works</p>
              <p className="text-xs leading-relaxed text-blue-600">
                All time logs for the selected project will be fetched from the server, 
                hours totaled, and multiplied by the hourly rate to compute the invoice amount.
              </p>
            </div>

            <button
              type="submit"
              disabled={generating || loadingProjects || !selectedProjectId}
              className="btn-primary w-full py-3 shadow-md shadow-primary-500/25"
            >
              {generating ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <>
                  <Sparkles size={16} /> Generate Preview <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* ── Preview Card ── */}
        {preview ? (
          <div className="card overflow-hidden border-primary-100 shadow-lg shadow-primary-500/10 animate-slide-up">
            {/* Invoice header */}
            <div className="p-7 bg-gradient-to-br from-primary-600 to-indigo-700 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-white/5 -translate-y-10 translate-x-10" />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div className="bg-white/20 backdrop-blur-sm p-2.5 rounded-xl">
                    <FileText size={22} className="text-white" />
                  </div>
                  <div className="text-right">
                    <p className="text-white/60 text-xs font-semibold uppercase tracking-wider">Invoice</p>
                    <p className="text-white font-black text-lg">#{preview.id.substring(0, 8).toUpperCase()}</p>
                  </div>
                </div>
                <h3 className="text-2xl font-black text-white leading-tight">{preview.projectTitle}</h3>
                <p className="text-primary-200 text-sm font-medium mt-1 flex items-center gap-1.5">
                  <Clock size={13} /> Generated on {preview.date}
                </p>
              </div>
            </div>

            {/* Invoice body */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4 text-center border border-gray-100">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
                    <Clock size={11} /> Hours Logged
                  </p>
                  <p className="text-3xl font-black text-gray-900">{preview.totalHours}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{preview.logCount} entries</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4 text-center border border-gray-100">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
                    <IndianRupee size={11} /> Hourly Rate
                  </p>
                  <p className="text-3xl font-black text-gray-900">₹{preview.hourlyRate}</p>
                  <p className="text-xs text-gray-400 mt-0.5">per hour</p>
                </div>
              </div>

              {/* Total */}
              <div className="bg-gradient-to-r from-primary-50 to-indigo-50 border border-primary-100 rounded-xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-primary-600 uppercase tracking-wider">Total Amount Due</p>
                  {clientEmail && (
                    <p className="text-xs text-gray-500 mt-1">To: {clientEmail}</p>
                  )}
                </div>
                <p className="text-4xl font-black text-primary-700">
                  ₹{parseFloat(preview.totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 0 })}
                </p>
              </div>

              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full btn-primary bg-gray-900 hover:bg-black py-3.5 shadow-lg shadow-gray-900/30 text-base mt-2"
              >
                {saving ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <><CheckCircle size={18} /> Save & Create Invoice</>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="h-full min-h-[400px] border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-center p-8 bg-gray-50/50">
            <div className="w-16 h-16 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center mb-4 mx-auto">
              <FileText size={28} className="text-gray-300" />
            </div>
            <h3 className="text-base font-bold text-gray-600">Invoice preview</h3>
            <p className="text-sm text-gray-400 mt-1 max-w-xs leading-relaxed">
              Select a project and click "Generate Preview" to see your invoice before saving.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
