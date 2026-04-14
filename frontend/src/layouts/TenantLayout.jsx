import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { FiHome, FiDollarSign, FiAlertCircle, FiLogOut, FiClock, FiList, FiArrowRightCircle, FiFileText } from 'react-icons/fi';
import api from '../services/api';
import NotificationBell from '../components/NotificationBell';

const navItems = [
  { to: '/tenant/dashboard',      icon: FiHome,             label: 'My Home' },
  { to: '/tenant/payment',        icon: FiDollarSign,       label: 'Pay Rent' },
  { to: '/tenant/rent-history',   icon: FiList,             label: 'Rent History' },
  { to: '/tenant/complaints',     icon: FiAlertCircle,      label: 'Complaints' },
  { to: '/tenant/exit-request',   icon: FiArrowRightCircle, label: 'Exit Request' },
  { to: '/tenant/rent-agreement', icon: FiFileText,         label: 'Rent Agreement' },
];

const TenantLayout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 flex flex-col bg-gradient-to-b from-primary-800 to-primary-900 text-white flex-shrink-0">
        {/* Brand */}
        <div className="px-6 py-7 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-white font-black text-lg">SE</div>
            <span className="text-xl font-extrabold tracking-tight">StayEase</span>
            
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-white/20 text-white shadow-inner'
                    : 'text-primary-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon size={18} className={active ? 'text-white' : 'text-primary-300'} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Profile + Logout */}
        <div className="px-4 py-5 border-t border-white/10">
          <div 
            onClick={() => navigate('/tenant/profile')}
            className="flex items-center gap-3 mb-4 px-2 cursor-pointer group hover:bg-white/5 py-2 rounded-xl transition-all"
          >
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 group-hover:bg-primary-400 group-hover:text-white transition-all">
              {(user?.name || user?.sub || 'T')[0].toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-white text-sm font-semibold truncate group-hover:text-primary-200 transition-all">{user?.name || user?.sub}</p>
              <p className="text-primary-300 text-xs">View Profile</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-2.5 rounded-xl text-primary-200 hover:text-red-300 hover:bg-red-500/10 transition-all text-sm font-semibold"
          >
            <FiLogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 h-16 flex items-center justify-between px-8 flex-shrink-0 sticky top-0 z-10">
          <div className="text-sm font-semibold text-gray-800">
            {navItems.find(n => n.to === location.pathname)?.label || 'My Home'}
          </div>
          <div className="flex items-center gap-4">
            <NotificationBell />
          </div>
        </header>
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-8 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default TenantLayout;
