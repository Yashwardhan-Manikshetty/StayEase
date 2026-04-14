import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { FiHome, FiUsers, FiDollarSign, FiAlertCircle, FiLogOut, FiFileText, FiSettings, FiClock, FiArrowRightCircle } from 'react-icons/fi';
import { MdOutlineApartment } from 'react-icons/md';
import api from '../services/api';
import NotificationBell from '../components/NotificationBell';

const navItems = [
  { to: '/owner/dashboard',       icon: FiHome,             label: 'Dashboard' },
  { to: '/owner/properties',      icon: MdOutlineApartment, label: 'Properties & Units' },
  { to: '/owner/tenants',         icon: FiUsers,            label: 'Tenants' },
  { to: '/owner/payments',        icon: FiDollarSign,       label: 'Review Payments' },
  { to: '/owner/rent-history',    icon: FiClock,            label: 'Rent History' },
  { to: '/owner/payment-details', icon: FiSettings,         label: 'Payment Configuration' },
  { to: '/owner/complaints',      icon: FiAlertCircle,      label: 'Complaints' },
  { to: '/owner/exit-requests',   icon: FiArrowRightCircle, label: 'Exit Requests' },
];

const OwnerLayout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 flex flex-col bg-slate-900 text-white flex-shrink-0 overflow-hidden">
        {/* Brand */}
        <div className="px-6 py-7 border-b border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center text-white font-black text-lg">SE</div>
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
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/40'
                    : 'text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon size={18} className={active ? 'text-white' : 'text-slate-500'} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Profile + Logout */}
        <div className="px-4 py-5 border-t border-white/10">
          <div 
            onClick={() => navigate('/owner/profile')}
            className="flex items-center gap-3 mb-4 px-2 cursor-pointer group hover:bg-white/5 py-2 rounded-xl transition-all"
          >
            <div className="w-9 h-9 rounded-full bg-primary-500/30 flex items-center justify-center text-primary-300 font-bold text-sm flex-shrink-0 group-hover:bg-primary-500 group-hover:text-white transition-all">
              {(user?.name || user?.sub || 'O')[0].toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-white text-sm font-semibold truncate group-hover:text-primary-300 transition-all">{user?.name || user?.sub}</p>
              <p className="text-slate-500 text-xs">View Profile</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all text-sm font-semibold"
          >
            <FiLogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 h-16 flex items-center justify-between px-8 flex-shrink-0 sticky top-0 z-10">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="text-gray-800 font-semibold">{navItems.find(n => n.to === location.pathname)?.label || 'Dashboard'}</span>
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

export default OwnerLayout;
