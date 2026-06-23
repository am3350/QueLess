import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, Clock, User, Menu } from 'lucide-react';

export const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;
  
  const linkClass = (path) => 
    `text-sm font-medium transition-colors duration-200 ${
      isActive(path) ? 'text-brand-primary' : 'text-gray-400 hover:text-white'
    }`;

  return (
    <nav className="sticky top-0 z-40 w-full bg-brand-bgDark/80 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Mobile Menu Toggle */}
          <div className="flex items-center space-x-3">
            {user?.role === 'admin' && (
              <button
                onClick={onMenuClick}
                className="md:hidden text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/5"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <Link to={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/'} className="flex items-center space-x-2">
              <div className="bg-brand-primary p-2 rounded-lg text-white">
                <Clock className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold tracking-tight text-white">QueueLess</span>
            </Link>
          </div>

          {/* Navigation Links for Desk */}
          {user && (
            <div className="hidden md:flex space-x-8">
              {user.role === 'admin' ? (
                <>
                  <Link to="/admin" className={linkClass('/admin')}>Dashboard</Link>
                  <Link to="/admin/queue" className={linkClass('/admin/queue')}>Queue Control</Link>
                  <Link to="/admin/analytics" className={linkClass('/admin/analytics')}>Analytics</Link>
                </>
              ) : (
                <>
                  <Link to="/dashboard" className={linkClass('/dashboard')}>Dashboard</Link>
                  <Link to="/book" className={linkClass('/book')}>Book Appointment</Link>
                  <Link to="/history" className={linkClass('/history')}>Booking History</Link>
                </>
              )}
            </div>
          )}

          {/* User Status / CTA */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-3 sm:space-x-4">
                <div className="hidden sm:flex items-center space-x-1.5 text-gray-300">
                  <User className="w-4 h-4 text-brand-primary" />
                  <span className="text-sm font-medium">{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1.5 px-3 py-1.5 border border-white/10 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-all duration-200 text-xs font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-sm font-medium text-gray-300 hover:text-white transition-colors duration-200"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-brand-primary hover:bg-brand-primary/90 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-all duration-200 shadow-md shadow-brand-primary/20"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
