import React, { useState, useEffect } from 'react';
import { Search, Users, Briefcase, Star, Loader2, X, CheckCircle, IndianRupee } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../services/api';

// Avatar gradient options
const GRADIENTS = [
  'from-violet-500 to-purple-600',
  'from-blue-500 to-cyan-600',
  'from-emerald-500 to-teal-600',
  'from-orange-500 to-amber-600',
  'from-pink-500 to-rose-600',
  'from-indigo-500 to-blue-600',
];

function FreelancerCard({ freelancer, onHire }) {
  const [hiring, setHiring] = useState(false);
  const [projectTitle, setProjectTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const initial = (freelancer.name || freelancer.email || '?').charAt(0).toUpperCase();
  const colorIdx = (freelancer._id || '').charCodeAt(0) % GRADIENTS.length;
  const gradient = GRADIENTS[colorIdx];
  const displayName = freelancer.name || freelancer.email?.split('@')[0] || 'Freelancer';

  const handleConfirm = async () => {
    if (!projectTitle.trim()) return toast.error('Enter a project title');
    setLoading(true);
    try {
      await onHire(freelancer._id, projectTitle);
      setHiring(false);
      setProjectTitle('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-6 flex flex-col group relative overflow-hidden">
      {/* Gradient top bar */}
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${gradient} transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500`} />

      {/* Profile */}
      <div className="flex items-start gap-4 mb-4">
        <div className={`avatar-xl bg-gradient-to-br ${gradient} flex-shrink-0`}>
          {initial}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-bold text-gray-900 truncate">{displayName}</h3>
          <p className="text-sm text-gray-500 truncate">{freelancer.email}</p>
          <div className="flex items-center gap-0.5 mt-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={12} className={`${i < 4 ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}`} />
            ))}
            <span className="text-xs text-gray-400 ml-1 font-medium">4.0</span>
          </div>
        </div>
      </div>

      {/* Bio */}
      <p className="text-sm text-gray-500 line-clamp-3 leading-relaxed mb-4 min-h-[60px]">
        {freelancer.bio || 'This freelancer has not provided a bio yet.'}
      </p>

      {/* Skills */}
      <div className="flex flex-wrap gap-1.5 mb-5 min-h-[28px]">
        {freelancer.skills?.length > 0 ? (
          freelancer.skills.slice(0, 5).map((skill, i) => (
            <span key={i} className="badge-blue">{skill}</span>
          ))
        ) : (
          <span className="text-xs text-gray-300 italic">No skills listed</span>
        )}
        {freelancer.skills?.length > 5 && (
          <span className="badge-gray">+{freelancer.skills.length - 5}</span>
        )}
      </div>

      {/* Hourly rate (if provided) */}
      {freelancer.hourlyRate && (
        <div className="flex items-center gap-1.5 text-sm font-bold text-gray-700 mb-4">
          <IndianRupee size={14} className="text-emerald-500" />
          {freelancer.hourlyRate}/hr
        </div>
      )}

      {/* Hire section */}
      <div className="mt-auto pt-4 border-t border-gray-50">
        {hiring ? (
          <div className="space-y-3 animate-fade-in">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Project Title *</label>
              <input
                type="text"
                className="input-field text-sm"
                placeholder="e.g. E-commerce Website"
                value={projectTitle}
                onChange={e => setProjectTitle(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleConfirm()}
                autoFocus
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleConfirm}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-1.5 bg-primary-600 text-white py-2 rounded-xl text-xs font-bold hover:bg-primary-700 transition-colors disabled:opacity-70"
              >
                {loading ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle size={13} />}
                Confirm Hire
              </button>
              <button
                onClick={() => { setHiring(false); setProjectTitle(''); }}
                className="flex items-center justify-center px-3 py-2 rounded-xl text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setHiring(true)}
            className="w-full py-2.5 rounded-xl text-sm font-bold text-primary-700 bg-primary-50 hover:bg-primary-600 hover:text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
          >
            Hire Freelancer
          </button>
        )}
      </div>
    </div>
  );
}

export default function FreelancerList() {
  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('');

  const fetchFreelancers = async (skill = '') => {
    setLoading(true);
    try {
      const res = await api.get(`/freelancers${skill ? `?skill=${skill}` : ''}`);
      setFreelancers(res.data);
    } catch {
      toast.error('Failed to fetch freelancers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => fetchFreelancers(skillFilter), 350);
    return () => clearTimeout(t);
  }, [skillFilter]);

  const handleHire = async (freelancerId, projectTitle) => {
    try {
      await api.post('/hire', { freelancerId, projectTitle });
      toast.success('Freelancer hired! They will receive an invitation. 🎉');
    } catch {
      toast.error('Failed to hire freelancer');
      throw new Error('hire failed');
    }
  };

  const filtered = freelancers.filter(f =>
    (f.name || f.email || '').toLowerCase().includes(search.toLowerCase()) ||
    f.skills?.some(s => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-7 animate-fade-in">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Users size={22} className="text-primary-600" /> Find Freelancers
          </h1>
          <p className="page-subtitle">Discover and hire talented professionals for your projects.</p>
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
          <span className="bg-gray-100 px-3 py-1.5 rounded-lg">
            {filtered.length} freelancer{filtered.length !== 1 ? 's' : ''} found
          </span>
        </div>
      </div>

      {/* ── Search and filter ── */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search size={16} />
          </div>
          <input
            type="text"
            placeholder="Search by name or skill..."
            className="input-field pl-10"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="relative sm:w-56">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Briefcase size={16} />
          </div>
          <input
            type="text"
            placeholder="Filter by skill (server)..."
            className="input-field pl-10"
            value={skillFilter}
            onChange={e => setSkillFilter(e.target.value)}
          />
        </div>
      </div>

      {/* ── Grid ── */}
      {loading ? (
        <div className="flex justify-center items-center h-56 card-flat">
          <div className="text-center">
            <Loader2 className="animate-spin text-primary-500 mx-auto mb-2" size={32} />
            <p className="text-sm text-gray-400 font-medium">Finding freelancers...</p>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-flat p-16 text-center">
          <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Users size={28} className="text-gray-300" />
          </div>
          <h3 className="text-base font-bold text-gray-600">No freelancers found</h3>
          <p className="text-sm text-gray-400 mt-1">Try adjusting your search or filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(f => (
            <FreelancerCard key={f._id} freelancer={f} onHire={handleHire} />
          ))}
        </div>
      )}
    </div>
  );
}
