import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Play, Square, Clock, Plus, Briefcase, Calendar, 
  Loader2, Trash2, Timer, CheckCircle, History,
  ChevronDown
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

function formatDuration(seconds) {
  if (!seconds || seconds <= 0) return '0h 0m';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function formatClock(totalSeconds) {
  const h = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export default function TimeTracking() {
  const [projects, setProjects] = useState([]);
  const [timeLogs, setTimeLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  // Live timer state
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [activeProjectId, setActiveProjectId] = useState('');
  const [activeStartTime, setActiveStartTime] = useState(null);
  const [savingTimer, setSavingTimer] = useState(false);
  const intervalRef = useRef(null);

  // Manual entry state
  const [projectId, setProjectId] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [submittingManual, setSubmittingManual] = useState(false);

  // Fetch projects on mount
  useEffect(() => {
    api.get('/freelancer/projects')
      .then(res => setProjects(res.data))
      .catch(() => {});
  }, []);

  // Timer interval
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => setElapsed(prev => prev + 1), 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  const fetchLogs = useCallback(async (projId) => {
    if (!projId) return;
    setLoadingLogs(true);
    try {
      const res = await api.get(`/time/${projId}`);
      setTimeLogs(res.data || []);
    } catch {
      setTimeLogs([]);
    } finally {
      setLoadingLogs(false);
    }
  }, []);

  const handleProjectChange = (id) => {
    setActiveProjectId(id);
    fetchLogs(id);
  };

  const handleToggleTimer = async () => {
    if (!isRunning) {
      if (!activeProjectId) return toast.error('Please select a project first');
      setActiveStartTime(new Date().toISOString());
      setIsRunning(true);
      toast.success('⏱ Timer started!');
    } else {
      const endTimeISO = new Date().toISOString();
      setIsRunning(false);
      setSavingTimer(true);
      try {
        const res = await api.post('/time', {
          projectId: activeProjectId,
          startTime: activeStartTime,
          endTime: endTimeISO,
        });
        setTimeLogs(prev => [res.data, ...prev]);
        toast.success(`✅ Logged ${formatDuration(elapsed)} successfully!`);
        setElapsed(0);
        setActiveStartTime(null);
      } catch {
        toast.error('Failed to save time log');
      } finally {
        setSavingTimer(false);
      }
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!projectId || !startTime || !endTime)
      return toast.error('Please fill all fields');
    const start = new Date(startTime);
    const end = new Date(endTime);
    if (end <= start) return toast.error('End time must be after start time');

    setSubmittingManual(true);
    try {
      const res = await api.post('/time', {
        projectId,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      });
      if (projectId === activeProjectId) {
        setTimeLogs(prev => [res.data, ...prev]);
      }
      setStartTime('');
      setEndTime('');
      toast.success('Time entry logged!');
    } catch {
      toast.error('Failed to log time');
    } finally {
      setSubmittingManual(false);
    }
  };

  const totalLoggedSeconds = timeLogs.reduce((sum, l) => sum + (l.duration || 0), 0);

  // Find active project name
  const activeProject = projects.find(p => (p._id || p.id) === activeProjectId);

  return (
    <div className="space-y-7 animate-fade-in">
      {/* ── Header ── */}
      <div>
        <h1 className="page-title flex items-center gap-2">
          <Timer size={22} className="text-primary-600" /> Time Tracking
        </h1>
        <p className="page-subtitle">Log billable hours and track project time accurately.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-7">
        {/* ── Left Column ── */}
        <div className="xl:col-span-1 space-y-5">
          {/* Live Timer Card */}
          <div className="card-flat overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-50 bg-gradient-to-r from-primary-50 to-white flex items-center gap-2">
              <Clock size={16} className="text-primary-600" />
              <h2 className="text-sm font-bold text-gray-900">Live Timer</h2>
              {isRunning && (
                <span className="ml-auto flex items-center gap-1.5 text-xs font-bold text-red-500">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> Recording
                </span>
              )}
            </div>
            <div className="p-6">
              {/* Project selector */}
              <div className="mb-5">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Project</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Briefcase size={15} />
                  </div>
                  <select
                    className="input-field pl-9 pr-8 appearance-none font-medium"
                    value={activeProjectId}
                    onChange={e => handleProjectChange(e.target.value)}
                    disabled={isRunning || savingTimer}
                  >
                    <option value="">Select a project...</option>
                    {projects.map(p => (
                      <option key={p._id || p.id} value={p._id || p.id}>{p.projectTitle}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                    <ChevronDown size={14} />
                  </div>
                </div>
              </div>

              {/* Clock display */}
              <div className="flex flex-col items-center py-6">
                <div className={`relative w-44 h-44 rounded-full flex items-center justify-center mb-5 transition-all duration-500 ${
                  isRunning
                    ? 'bg-primary-50 shadow-[0_0_0_6px_rgba(99,102,241,0.1),0_0_0_12px_rgba(99,102,241,0.05)]'
                    : 'bg-gray-50 shadow-inner'
                }`}>
                  {isRunning && (
                    <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary-500 animate-spin-slow" />
                  )}
                  <div className="text-center">
                    <span className={`text-4xl font-black tracking-tighter tabular-nums ${isRunning ? 'text-primary-700' : 'text-gray-800'}`}>
                      {formatClock(elapsed)}
                    </span>
                    {activeProject && (
                      <p className="text-xs text-gray-400 font-medium mt-1 px-4 truncate max-w-[140px]">
                        {activeProject.projectTitle}
                      </p>
                    )}
                  </div>
                </div>

                {/* Controls */}
                <div className="w-full flex gap-3">
                  <button
                    onClick={handleToggleTimer}
                    disabled={savingTimer}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white shadow-md transition-all duration-300 disabled:opacity-75 ${
                      isRunning
                        ? 'bg-red-500 hover:bg-red-600 shadow-red-500/30'
                        : 'bg-primary-600 hover:bg-primary-700 shadow-primary-500/30'
                    }`}
                  >
                    {savingTimer
                      ? <Loader2 className="animate-spin" size={18} />
                      : isRunning
                        ? <><Square size={16} fill="white" /> Save & Stop</>
                        : <><Play size={16} fill="white" /> {elapsed > 0 ? 'Resume' : 'Start Timer'}</>
                    }
                  </button>
                  {elapsed > 0 && !isRunning && (
                    <button
                      onClick={() => { setElapsed(0); setActiveStartTime(null); }}
                      className="px-4 py-3 rounded-xl font-bold text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                    >
                      Discard
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Manual Entry */}
          <div className="card-flat overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-50 flex items-center gap-2">
              <Plus size={16} className="text-gray-500" />
              <h2 className="text-sm font-bold text-gray-900">Manual Entry</h2>
            </div>
            <form onSubmit={handleManualSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Project</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Briefcase size={15} />
                  </div>
                  <select
                    className="input-field pl-9 pr-8 appearance-none font-medium"
                    value={projectId}
                    onChange={e => setProjectId(e.target.value)}
                    disabled={submittingManual}
                  >
                    <option value="">Select project...</option>
                    {projects.map(p => (
                      <option key={p._id || p.id} value={p._id || p.id}>{p.projectTitle}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                    <ChevronDown size={14} />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Start Time</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Calendar size={15} />
                  </div>
                  <input
                    type="datetime-local"
                    className="input-field pl-9"
                    value={startTime}
                    onChange={e => setStartTime(e.target.value)}
                    disabled={submittingManual}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">End Time</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Calendar size={15} />
                  </div>
                  <input
                    type="datetime-local"
                    className="input-field pl-9"
                    value={endTime}
                    onChange={e => setEndTime(e.target.value)}
                    disabled={submittingManual}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={submittingManual}
                className="btn-primary w-full"
              >
                {submittingManual ? <Loader2 className="animate-spin" size={16} /> : <><Plus size={15} /> Log Entry</>}
              </button>
            </form>
          </div>
        </div>

        {/* ── Right Column: Logs ── */}
        <div className="xl:col-span-2">
          <div className="card-flat overflow-hidden h-full flex flex-col">
            <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History size={16} className="text-gray-500" />
                <h2 className="text-sm font-bold text-gray-900">Time Log History</h2>
              </div>
              {timeLogs.length > 0 && (
                <div className="flex items-center gap-4 text-xs text-gray-500 font-medium">
                  <span>{timeLogs.length} entries</span>
                  <span className="font-bold text-primary-600">{formatDuration(totalLoggedSeconds)} total</span>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto">
              {!activeProjectId ? (
                <div className="p-12 text-center">
                  <div className="empty-icon bg-gray-50 mx-auto">
                    <Clock size={28} className="text-gray-300" />
                  </div>
                  <p className="text-sm font-semibold text-gray-500 mt-4">Select a project to view logs</p>
                  <p className="text-xs text-gray-400 mt-1">Choose a project from the timer to see its history.</p>
                </div>
              ) : loadingLogs ? (
                <div className="flex justify-center items-center h-48">
                  <Loader2 className="animate-spin text-primary-500" size={28} />
                </div>
              ) : timeLogs.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="empty-icon bg-gray-50 mx-auto">
                    <CheckCircle size={28} className="text-gray-300" />
                  </div>
                  <p className="text-sm font-semibold text-gray-500 mt-4">No logs yet</p>
                  <p className="text-xs text-gray-400 mt-1">Start the timer or log a manual entry!</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {timeLogs.map((log, i) => {
                    const start = new Date(log.startTime);
                    const end = new Date(log.endTime);
                    const dur = log.duration || 0;
                    return (
                      <div key={log._id || i} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50/60 transition-colors group">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center flex-shrink-0">
                            <Clock size={15} className="text-primary-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900">
                              {start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5 font-medium">
                              {start.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                              {' → '}
                              {end.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <span className="text-sm font-black text-gray-800 bg-gray-50 border border-gray-100 px-3 py-1 rounded-full">
                            {formatDuration(dur)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Summary footer */}
            {timeLogs.length > 0 && (
              <div className="px-6 py-4 border-t border-gray-50 bg-gradient-to-r from-primary-50 to-white flex items-center justify-between">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Logged</span>
                <span className="text-lg font-black text-primary-700">{formatDuration(totalLoggedSeconds)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
