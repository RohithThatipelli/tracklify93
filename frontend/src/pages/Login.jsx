import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Loader2, Eye, EyeOff, ArrowRight, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) return toast.error('Please fill in all fields');
    setLoading(true);
    try {
      const { data } = await api.post('/login', formData);
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);
      localStorage.setItem('userId', data.id);
      toast.success('Welcome back! 👋');
      navigate(data.role === 'client' ? '/client-dashboard' : '/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Left: Branding Panel ── */}
      <div className="hidden lg:flex lg:w-[55%] relative bg-gradient-to-br from-primary-600 via-primary-700 to-indigo-800 overflow-hidden">
        {/* Decorative orbs */}
        <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] rounded-full bg-white/5 blur-3xl" />
        <div className="absolute bottom-[-80px] right-[-80px] w-[400px] h-[400px] rounded-full bg-indigo-400/10 blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-[200px] h-[200px] rounded-full bg-primary-400/10 blur-2xl" />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="bg-white/20 backdrop-blur-sm text-white p-2.5 rounded-xl border border-white/20">
              <Zap size={22} className="fill-white" />
            </div>
            <span className="font-black text-2xl text-white tracking-tight">Tracklify</span>
          </div>

          {/* Hero text */}
          <div>
            <h1 className="text-5xl font-black text-white leading-tight mb-6">
              Manage your<br />
              <span className="text-primary-200">freelance business</span><br />
              like a pro.
            </h1>
            <p className="text-primary-200 text-lg font-medium leading-relaxed max-w-md">
              Track hours, generate invoices, manage projects — all in one beautiful platform built for modern freelancers.
            </p>

            {/* Feature list */}
            <div className="mt-10 space-y-3">
              {[
                'Real-time time tracking',
                'Professional invoice generation',
                'Client payment management',
                'Project analytics & insights',
              ].map((feat, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                    <div className="w-2 h-2 rounded-full bg-white" />
                  </div>
                  <span className="text-primary-100 text-sm font-medium">{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Testimonial-style card */}
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-5">
            <p className="text-white text-sm font-medium leading-relaxed italic">
              "Tracklify completely changed how I manage clients and invoices. I save hours every week."
            </p>
            <div className="flex items-center gap-3 mt-4">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-xs">
                AK
              </div>
              <div>
                <p className="text-white text-xs font-bold">Arjun Kumar</p>
                <p className="text-primary-300 text-xs">Full-stack Freelancer</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Right: Login Form ── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="bg-primary-600 text-white p-2 rounded-xl shadow-sm shadow-primary-600/30">
              <Zap size={18} className="fill-white" />
            </div>
            <span className="font-black text-xl text-gray-900">Tracklify</span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Welcome back</h2>
            <p className="text-gray-500 mt-2 font-medium">Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Mail size={17} />
                </div>
                <input
                  type="email"
                  className="input-field pl-10"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={loading}
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-gray-700">Password</label>
                <button type="button" className="text-xs text-primary-600 font-semibold hover:underline">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock size={17} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input-field pl-10 pr-11"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  disabled={loading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-700 transition-colors"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn-primary w-full py-3 text-base shadow-lg shadow-primary-500/25 mt-2 group"
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  Sign in to Dashboard
                  <ArrowRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-100" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white px-4 text-xs text-gray-400 font-medium">
                  Don't have an account?
                </span>
              </div>
            </div>

            <Link
              to="/register"
              className="btn-secondary w-full py-3 text-base"
            >
              Create a free account
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
}
