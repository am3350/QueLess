import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import Footer from './components/layout/Footer';
import Spinner from './components/ui/Spinner';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import BookAppointment from './pages/BookAppointment';
import TokenStatus from './pages/TokenStatus';
import BookingHistory from './pages/BookingHistory';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import QueueControl from './pages/admin/QueueControl';
import ManageBookings from './pages/admin/ManageBookings';
import Analytics from './pages/admin/Analytics';

// Notifications Hook
import { useNotifications } from './hooks/useNotifications';

// Protected Route Shield Wrapper
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-brand-bgDark">
        <Spinner size="lg" />
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

function App() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  // Initialize and update theme class on body
  useEffect(() => {
    if (theme === 'dark') {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Wire up the live notification listeners
  useNotifications();

  const isAdminRoute = location.pathname.startsWith('/admin') && user?.role === 'admin';

  return (
    <div className="flex flex-col min-h-screen bg-brand-bgDark text-brand-textDark font-sans">
      {/* Toast Notifications Provider */}
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'glass-card border border-white/10 text-white text-xs py-3.5 px-5 rounded-xl',
          style: {
            background: '#1A1A2E',
            color: '#E2E8F0',
            border: '1px solid rgba(255,255,255,0.08)'
          }
        }}
      />

      {/* Global Navbar */}
      <Navbar theme={theme} setTheme={setTheme} onMenuClick={() => setSidebarOpen(true)} />

      {/* Main Body */}
      <div className="flex flex-1 relative">
        {/* Persistent Admin Sidebar drawer */}
        {isAdminRoute && (
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        )}

        {/* Dynamic Route views panel */}
        <main className="flex-1 w-full overflow-y-auto">
          <Routes>
            {/* Public */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={!user ? <Login /> : <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} />} />
            <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />

            {/* Protected Customer Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <UserDashboard />
              </ProtectedRoute>
            } />
            <Route path="/book" element={
              <ProtectedRoute>
                <BookAppointment />
              </ProtectedRoute>
            } />
            <Route path="/token/:id" element={
              <ProtectedRoute>
                <TokenStatus />
              </ProtectedRoute>
            } />
            <Route path="/history" element={
              <ProtectedRoute>
                <BookingHistory />
              </ProtectedRoute>
            } />

            {/* Protected Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute adminOnly>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/queue" element={
              <ProtectedRoute adminOnly>
                <QueueControl />
              </ProtectedRoute>
            } />
            <Route path="/admin/bookings" element={
              <ProtectedRoute adminOnly>
                <ManageBookings />
              </ProtectedRoute>
            } />
            <Route path="/admin/analytics" element={
              <ProtectedRoute adminOnly>
                <Analytics />
              </ProtectedRoute>
            } />

            {/* Fallback redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      {/* Global Footer */}
      {!isAdminRoute && <Footer />}
    </div>
  );
}

export default App;
