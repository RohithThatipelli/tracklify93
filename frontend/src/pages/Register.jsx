import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, Loader2, Eye, EyeOff, ArrowRight, Zap, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'freelancer' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      return toast.error('Please fill in all fields');
    }
    if (formData.password.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }
    setLoading(true);
    try {
      await api.post('/register', formData);
      toast.success('Account created! Please sign in.');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    {
      value: 'freelancer',
      label: 'Freelancer',
      desc: 'Track time, manage projects & generate invoices',
      icon: '💼',
    },
    {
      value: 'client',
      label: 'Client',
      desc: 'Hire freelancers, review work & pay invoices',
      icon: '🏢',
    },
  ];

  return (
    <div className="min-h-screen flex">
      {/* ── Left: Branding Panel ── */}
      <div className="hidden lg:flex lg:w-[45%] relative bg-gradient-to-br from-indigo-900 via-primary-800 to-primary-600 overflow-hidden">
        <div className="absolute top-[-120px] right-[-80px] w-[400px] h-[400px] rounded-full bg-white/5 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full bg-primary-400/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-center p-12 w-full">
          <div className="flex items-center gap-3 mb-12">
            <div className="bg-white/20 backdrop-blur-sm text-white p-2.5 rounded-xl border border-white/20">
              <Zap size={22} className="fill-white" />
            </div>
            <span className="font-black text-2xl text-white tracking-tight">Tracklify</span>
          </div>

          <h1 className="text-4xl font-black text-white leading-tight mb-4">
            Start your<br />
            <span className="text-primary-200">journey today.</span>
          </h1>
          <p className="text-primary-200 text-base font-medium leading-relaxed mb-10">
            Join thousands of freelancers and clients managing their work smarter.
          </p>

          <div className="space-y-4">
            {[
              'Free account, no credit card needed',
              'Professional invoice generation',
              'Real-time project tracking',
              'Secure Razorpay payments',
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <CheckCircle size={18} className="text-emerald-300 flex-shrink-0" />
                <span className="text-primary-100 text-sm font-medium">{item}</span>
              </div>
            ))}
          </div>

          <div className="mt-12 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-5">
            <div className="flex items-center gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <span key={i} className="text-amber-400 text-sm">★</span>
              ))}
            </div>
            <p className="text-white text-sm font-medium leading-relaxed italic">
              "Best tool for managing my freelance workflow. The invoice feature alone saves me hours."
            </p>
            <p className="text-primary-300 text-xs mt-3 font-semibold">— Priya S., UI/UX Designer</p>
          </div>
        </div>
      </div>

      {/* ── Right: Register Form ── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-white overflow-y-auto">
        <div className="w-full max-w-md py-8">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="bg-primary-600 text-white p-2 rounded-xl shadow-sm shadow-primary-600/30">
              <Zap size={18} className="fill-white" />
            </div>
            <span className="font-black text-xl text-gray-900">Tracklify</span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Create account</h2>
            <p className="text-gray-500 mt-2 font-medium">Get started with Tracklify for free</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <User size={17} />
                </div>
                <input
                  type="text"
                  className="input-field pl-10"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  disabled={loading}
                  autoComplete="name"
                />
              </div>
            </div>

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
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock size={17} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input-field pl-10 pr-11"
                  placeholder="Min. 6 characters"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  disabled={loading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-700 transition-colors"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {/* Password strength */}
              {formData.password.length > 0 && (
                <div className="mt-2 flex gap-1">
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                        formData.password.length >= (i + 1) * 2
                          ? formData.password.length >= 8 ? 'bg-emerald-500' : 'bg-amber-400'
                          : 'bg-gray-100'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Role selector */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">I am a...</label>
              <div className="grid grid-cols-2 gap-3">
                {roles.map((role) => (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, role: role.value })}
                    className={`flex flex-col items-start p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                      formData.role === role.value
                        ? 'border-primary-500 bg-primary-50 shadow-sm shadow-primary-500/20'
                        : 'border-gray-100 hover:border-gray-200 bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <span className="text-xl mb-1.5">{role.icon}</span>
                    <span className={`text-sm font-bold ${formData.role === role.value ? 'text-primary-700' : 'text-gray-800'}`}>
                      {role.label}
                    </span>
                    <span className="text-xs text-gray-500 mt-0.5 leading-snug">{role.desc}</span>
                    {formData.role === role.value && (
                      <div className="absolute top-2 right-2">
                        <CheckCircle size={14} className="text-primary-600" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn-primary w-full py-3 text-base shadow-lg shadow-primary-500/25 group"
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  Create Account
                  <ArrowRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>

            <p className="text-center text-sm text-gray-500">
              Already have an account?{' '}
              <Link to="/" className="font-semibold text-primary-600 hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
