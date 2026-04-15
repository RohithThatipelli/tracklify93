import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, AlertTriangle, Zap } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-indigo-50 flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-10">
          <div className="bg-primary-600 text-white p-2 rounded-xl">
            <Zap size={18} className="fill-white" />
          </div>
          <span className="font-black text-xl text-gray-900">Tracklify</span>
        </div>

        {/* Number */}
        <div className="relative mb-6 inline-block">
          <p className="text-[120px] font-black text-gray-100 leading-none select-none">404</p>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="p-5 bg-white rounded-3xl shadow-xl border border-gray-100">
              <AlertTriangle size={48} className="text-amber-400" />
            </div>
          </div>
        </div>

        <h1 className="text-2xl font-black text-gray-900 mb-3">Page Not Found</h1>
        <p className="text-gray-500 text-base mb-8 leading-relaxed">
          The page you're looking for doesn't exist or has been moved.
        </p>

        <div className="flex gap-3 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="btn-secondary px-6 py-2.5"
          >
            Go Back
          </button>
          <button
            onClick={() => navigate('/')}
            className="btn-primary px-6 py-2.5 shadow-md shadow-primary-500/25"
          >
            <Home size={16} /> Home
          </button>
        </div>
      </div>
    </div>
  );
}
