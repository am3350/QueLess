import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, Clock, User, Menu, Settings, Sun, Moon } from 'lucide-react';

export const Navbar = ({ theme, setTheme, onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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

          {/* User Status / CTA & Settings Panel */}
          <div className="flex items-center space-x-3 sm:space-x-4 relative" ref={dropdownRef}>
            {/* Theme Toggle & Settings Trigger button */}
            <button
              onClick={() => setSettingsOpen(!settingsOpen)}
              className="p-2 border border-white/10 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-all duration-200"
              title="Open Settings"
            >
              <Settings className="w-4.5 h-4.5 text-brand-primary" />
            </button>

            {/* Dropdown Card */}
            {settingsOpen && (
              <div className="absolute right-0 top-12 w-64 bg-brand-surfDark border border-white/10 rounded-xl shadow-xl z-50 p-4 transition-all duration-200 glass-card">
                {/* Header */}
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Settings</h4>
                
                {/* Theme switching option */}
                <div className="flex items-center justify-between py-2 border-b border-white/5 mb-3 pb-3">
                  <span className="text-sm font-medium text-brand-textDark">Theme</span>
                  <div className="flex bg-white/5 border border-white/10 rounded-lg p-0.5">
                    <button
                      onClick={() => setTheme('light')}
                      className={`p-1.5 rounded-md transition-colors ${
                        theme === 'light'
                          ? 'bg-brand-primary text-white font-semibold'
                          : 'text-gray-400 hover:text-white'
                      }`}
                      title="Light Mode"
                    >
                      <Sun className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setTheme('dark')}
                      className={`p-1.5 rounded-md transition-colors ${
                        theme === 'dark'
                          ? 'bg-brand-primary text-white font-semibold'
                          : 'text-gray-400 hover:text-white'
                      }`}
                      title="Dark Mode"
                    >
                      <Moon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Account Actions inside setting option */}
                <div className="flex flex-col space-y-2">
                  {user ? (
                    <>
                      <div className="flex items-center space-x-2 text-brand-textDark text-xs font-semibold py-1.5 px-2 rounded-lg bg-white/3 border border-white/5">
                        <User className="w-3.5 h-3.5 text-brand-primary" />
                        <div className="flex flex-col truncate">
                          <span className="truncate font-bold">{user.name}</span>
                          <span className="text-[10px] text-gray-500 truncate">{user.email}</span>
                        </div>
                      </div>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center space-x-2 px-3 py-2 border border-brand-danger/10 hover:bg-brand-danger/5 rounded-lg text-brand-danger transition-all duration-200 text-xs font-bold font-sans"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Logout</span>
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-col space-y-2">
                      <Link
                        to="/login"
                        onClick={() => setSettingsOpen(false)}
                        className="w-full text-center py-2 text-xs font-bold border border-white/10 hover:bg-white/5 text-brand-textDark rounded-lg transition-colors"
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setSettingsOpen(false)}
                        className="w-full text-center py-2 text-xs font-bold bg-brand-primary hover:bg-brand-primary/95 text-white rounded-lg transition-colors shadow-md"
                      >
                        Get Started
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Simple User Profile Detail label outside the settings panel for desktop */}
            {user && (
              <div className="hidden sm:flex items-center space-x-1.5 text-gray-300">
                <User className="w-4 h-4 text-brand-primary" />
                <span className="text-sm font-medium">{user.name}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
