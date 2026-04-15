import React, { useState, useEffect } from 'react';
import { 
  Loader2, Briefcase, FileText, IndianRupee, Trash2, 
  FolderOpen, Plus, Search, Filter, Clock, ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

const STATUS_COLOR = {
  active:   'badge-green',
  pending:  'badge-orange',
  rejected: 'badge-red',
  completed:'badge-blue',
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({ projectTitle: '', description: '', hourlyRate: '' });
  const [showForm, setShowForm] = useState(true);

  useEffect(() => { fetchProjects(); }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data);
    } catch {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.projectTitle || !formData.description || !formData.hourlyRate)
      return toast.error('Please fill in all fields');

    setSubmitting(true);
    try {
      const res = await api.post('/projects', {
        projectTitle: formData.projectTitle,
        description: formData.description,
        hourlyRate: Number(formData.hourlyRate),
      });
      setProjects([res.data, ...projects]);
      setFormData({ projectTitle: '', description: '', hourlyRate: '' });
      toast.success('Project created!');
    } catch {
      toast.error('Failed to create project');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    try {
      await api.delete(`/projects/${id}`);
      setProjects(projects.filter(p => (p._id || p.id) !== id));
      toast.success('Project deleted');
    } catch {
      toast.error('Failed to delete project');
    }
  };

  const filteredProjects = projects.filter(p =>
    p.projectTitle?.toLowerCase().includes(search.toLowerCase()) ||
    p.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-7 animate-fade-in">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Briefcase size={22} className="text-primary-600" /> Projects
          </h1>
          <p className="page-subtitle">Create and manage your project portfolio.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowForm(!showForm)}
            className={showForm ? 'btn-secondary' : 'btn-primary shadow-sm shadow-primary-500/25'}
          >
            {showForm ? 'Hide Form' : <><Plus size={16} /> New Project</>}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-7 items-start">
        {/* ── Create Form ── */}
        {showForm && (
          <div className="xl:col-span-1">
            <div className="card-flat overflow-hidden sticky top-6">
              <div className="px-6 py-5 border-b border-gray-50 bg-gradient-to-r from-primary-50 to-white">
                <div className="flex items-center gap-2">
                  <Plus size={18} className="text-primary-600" />
                  <h2 className="text-base font-bold text-gray-900">Add New Project</h2>
                </div>
                <p className="text-xs text-gray-500 mt-1">Fill out the details below</p>
              </div>

              <form onSubmit={handleCreate} className="p-6 space-y-5">
                {/* Title */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Project Title *</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                      <Briefcase size={15} />
                    </div>
                    <input
                      type="text"
                      className="input-field pl-10"
                      placeholder="e.g. Website Redesign"
                      value={formData.projectTitle}
                      onChange={e => setFormData({ ...formData, projectTitle: e.target.value })}
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description *</label>
                  <div className="relative">
                    <div className="absolute top-3 left-0 pl-3.5 flex pointer-events-none text-gray-400">
                      <FileText size={15} />
                    </div>
                    <textarea
                      rows={3}
                      className="input-field pl-10 resize-none"
                      placeholder="Describe the scope of work..."
                      value={formData.description}
                      onChange={e => setFormData({ ...formData, description: e.target.value })}
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* Hourly rate */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Hourly Rate (₹) *</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                      <IndianRupee size={15} />
                    </div>
                    <input
                      type="number"
                      className="input-field pl-10"
                      placeholder="e.g. 500"
                      value={formData.hourlyRate}
                      onChange={e => setFormData({ ...formData, hourlyRate: e.target.value })}
                      disabled={submitting}
                      min="0"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-primary w-full shadow-md shadow-primary-500/25"
                  disabled={submitting}
                >
                  {submitting ? <Loader2 className="animate-spin" size={18} /> : <><Plus size={16} /> Create Project</>}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ── Projects List ── */}
        <div className={showForm ? 'xl:col-span-2' : 'xl:col-span-3'}>
          {/* Search bar */}
          <div className="flex items-center gap-3 mb-5">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Search size={16} />
              </div>
              <input
                type="text"
                className="input-field pl-10"
                placeholder="Search projects..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button className="btn-secondary px-3">
              <Filter size={16} />
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-56 card-flat">
              <Loader2 className="animate-spin text-primary-500" size={32} />
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="card-flat p-12 flex flex-col items-center text-center">
              <div className="empty-icon bg-gray-50">
                <FolderOpen size={28} className="text-gray-300" />
              </div>
              <h3 className="text-base font-bold text-gray-700 mt-4">
                {search ? 'No projects match your search' : 'No projects yet'}
              </h3>
              <p className="text-sm text-gray-400 mt-1 max-w-xs">
                {search ? 'Try a different keyword.' : 'Use the form to create your first project.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {filteredProjects.map(project => {
                const id = project._id || project.id;
                const status = project.status || 'active';
                return (
                  <div
                    key={id}
                    className="card p-6 flex flex-col group relative"
                  >
                    {/* Delete button */}
                    <button
                      onClick={() => handleDelete(id)}
                      className="absolute top-4 right-4 p-2 rounded-xl text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all duration-200"
                      title="Delete Project"
                    >
                      <Trash2 size={16} />
                    </button>

                    {/* Top section */}
                    <div className="flex items-start gap-3 mb-4">
                      <div className="p-2.5 bg-primary-50 rounded-xl text-primary-600 flex-shrink-0">
                        <Briefcase size={18} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-bold text-gray-900 truncate pr-8">{project.projectTitle}</h3>
                        <span className={`mt-1 ${STATUS_COLOR[status] || 'badge-gray'}`}>{status}</span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-500 leading-relaxed flex-1 line-clamp-3 mb-4">
                      {project.description || 'No description provided.'}
                    </p>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-50 mt-auto">
                      <div className="flex items-center gap-1.5 text-gray-500">
                        <Clock size={14} />
                        <span className="text-xs font-medium">
                          {new Date(project.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-sm font-black text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full ring-1 ring-emerald-200">
                          <IndianRupee size={13} /> {project.hourlyRate}/hr
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
