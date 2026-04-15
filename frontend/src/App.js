import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import TimeTracking from './pages/TimeTracking';
import Invoice from './pages/Invoice';
import Invoices from './pages/Invoices';
import InvoiceGenerator from './pages/InvoiceGenerator';
import ClientDashboard from './pages/ClientDashboard';
import ClientInvoices from './pages/ClientInvoices';
import ClientInvoiceDetail from './pages/ClientInvoiceDetail';
import FreelancerList from './pages/FreelancerList';
import NotFound from './pages/NotFound';
import Layout from './components/Layout';

function PrivateRoute({ children, role }) {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');
  if (!token) return <Navigate to="/" replace />;
  if (role && role !== userRole) {
    return <Navigate to={userRole === 'client' ? '/client-dashboard' : '/dashboard'} replace />;
  }
  return <Layout>{children}</Layout>;
}

function App() {
  return (
    <Router>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: '12px',
            background: '#fff',
            color: '#111827',
            fontWeight: 500,
            fontSize: '13px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.04)',
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: '#fff' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#fff' },
          },
          duration: 3500,
        }}
      />

      <Routes>
        {/* Public */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Freelancer */}
        <Route path="/dashboard"    element={<PrivateRoute role="freelancer"><Dashboard /></PrivateRoute>} />
        <Route path="/projects"     element={<PrivateRoute role="freelancer"><Projects /></PrivateRoute>} />
        <Route path="/time"         element={<PrivateRoute role="freelancer"><TimeTracking /></PrivateRoute>} />
        <Route path="/invoices"     element={<PrivateRoute role="freelancer"><Invoices /></PrivateRoute>} />
        <Route path="/invoices/new" element={<PrivateRoute role="freelancer"><InvoiceGenerator /></PrivateRoute>} />
        <Route path="/invoice/:id"  element={<PrivateRoute role="freelancer"><Invoice /></PrivateRoute>} />

        {/* Client */}
        <Route path="/client-dashboard"       element={<PrivateRoute role="client"><ClientDashboard /></PrivateRoute>} />
        <Route path="/freelancers"            element={<PrivateRoute role="client"><FreelancerList /></PrivateRoute>} />
        <Route path="/client-invoices"        element={<PrivateRoute role="client"><ClientInvoices /></PrivateRoute>} />
        <Route path="/client-invoice/:id"     element={<PrivateRoute role="client"><ClientInvoiceDetail /></PrivateRoute>} />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;
