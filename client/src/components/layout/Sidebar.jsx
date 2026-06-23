import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Radio, CalendarRange, BarChart3, X } from 'lucide-react';

export const Sidebar = ({ isOpen, onClose }) => {
  const activeClass = 'flex items-center space-x-3 px-4 py-3 bg-brand-primary text-white rounded-xl transition-all shadow-md shadow-brand-primary/10';
  const inactiveClass = 'flex items-center space-x-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all';

  const menuItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Queue Control', path: '/admin/queue', icon: Radio },
    { name: 'Manage Bookings', path: '/admin/bookings', icon: CalendarRange },
    { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 }
  ];

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Sidebar Drawer Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-brand-surfDark border-r border-white/5 transition-transform duration-300 md:translate-x-0 md:static ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header on Mobile */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-white/5 md:hidden">
          <span className="text-lg font-bold text-white">Admin Controls</span>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sidebar Navigation Links */}
        <nav className="p-4 space-y-2 mt-4 md:mt-0">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/admin'}
                onClick={onClose}
                className={({ isActive }) => (isActive ? activeClass : inactiveClass)}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
