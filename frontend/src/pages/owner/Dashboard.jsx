import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { FiHome, FiGrid, FiUsers, FiTrendingUp, FiPlus } from 'react-icons/fi';

const StatCard = ({ label, value, icon: Icon, gradient, delay }) => (
  <div
    className="group relative bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:-translate-y-1 hover:shadow-xl transition-all duration-300 overflow-hidden cursor-default"
    style={{ animationDelay: delay }}
  >
    <div className={`absolute top-0 right-0 w-32 h-32 rounded-full -translate-y-8 translate-x-8 opacity-10 ${gradient}`}></div>
    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl mb-5 ${gradient} bg-opacity-15`}>
      <Icon size={22} className="text-white" />
    </div>
    <p className="text-3xl font-extrabold text-gray-900 mb-1">{value ?? '—'}</p>
    <p className="text-sm font-medium text-gray-500">{label}</p>
  </div>
);

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchDash = async () => {
      try {
        const res = await api.get('/owner/dashboard');
        setData(res.data.data);
      } catch (e) { }
    };
    fetchDash();
  }, []);

  return (
    <div className="animate-slide-up space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Dashboard</h1>
          <p className="text-gray-500 mt-1">Here's an overview of your portfolio</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/owner/properties/add"
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-bold transition-all hover:-translate-y-0.5 shadow-lg shadow-primary-500/30"
          >
            <FiPlus size={16} /> Add Property
          </Link>
        </div>
      </div>

      {/* Owner Code Banner */}
      {data?.ownerCode && (
        <div className="bg-gradient-to-r from-primary-600 to-indigo-700 rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-primary-100 text-xl font-medium mb-1.5 flex items-center gap-2"><span className="font-bold text-white text-base">{data?.name || 'Owner'}</span></p>
            <p className="text-primary-100 text-xs font-semibold mb-1 opacity-80 uppercase tracking-widest">Your Tracking Code:</p>
            <h2 className="text-xl font-extrabold tracking-widest font-mono">{data.ownerCode}</h2>
          </div>
          <span className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 transition px-4 py-2 rounded-xl text-sm font-bold cursor-pointer select-all" onClick={() => { navigator.clipboard.writeText(data.ownerCode) }}>
            📋 Copy Code
          </span>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard label="Total Properties" value={data?.totalProperties} icon={FiHome} gradient="bg-primary-600" delay="0ms" />
        <StatCard label="Total Units" value={data?.totalUnits} icon={FiGrid} gradient="bg-violet-600" delay="50ms" />
        <StatCard label="Occupied Units" value={data?.totalOccupiedUnits} icon={FiTrendingUp} gradient="bg-amber-500" delay="100ms" />
        <StatCard label="Active Tenants" value={data?.totalTenants} icon={FiUsers} gradient="bg-emerald-500" delay="150ms" />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { to: '/owner/properties', emoji: '🏢', label: 'Manage Properties' },
            { to: '/owner/tenants', emoji: '👥', label: 'View Tenants' },
            { to: '/owner/payments', emoji: '💳', label: 'Review Payments' },
            { to: '/owner/complaints', emoji: '📋', label: 'View Complaints' },
          ].map(({ to, emoji, label }) => (
            <Link
              key={to}
              to={to}
              className="flex flex-col items-center gap-3 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:-translate-y-1 hover:shadow-md hover:border-primary-100 transition-all duration-300 text-center group"
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">{emoji}</span>
              <span className="text-sm font-semibold text-gray-700">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
