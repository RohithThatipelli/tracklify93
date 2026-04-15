import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [children]);

  // Prevent body scroll when mobile menu open
  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar 
        onMenuToggle={() => setSidebarOpen(!sidebarOpen)} 
        menuOpen={sidebarOpen} 
      />
      
      <div className="flex flex-1 overflow-hidden relative">
        {/* ── Desktop Sidebar ── */}
        <div className="hidden md:flex md:flex-shrink-0">
          <div className="w-64 flex flex-col sticky top-16 h-[calc(100vh-4rem)]">
            <Sidebar />
          </div>
        </div>

        {/* ── Mobile Sidebar Overlay ── */}
        {sidebarOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-30 md:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            {/* Drawer */}
            <div className="fixed left-0 top-16 bottom-0 w-64 z-40 md:hidden shadow-2xl animate-slide-in">
              <Sidebar onClose={() => setSidebarOpen(false)} />
            </div>
          </>
        )}

        {/* ── Main Content ── */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 h-full animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
