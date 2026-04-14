import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import TenantOnboarding from './Onboarding';
import { FiMapPin, FiHome, FiDollarSign, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [profile, setProfile] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const fetchStatus = () => {
    Promise.all([
      api.get('/tenant/profile'),
      api.get('/tenant/payment-status').catch(() => ({ data: { data: null } }))
    ]).then(([profileRes, paymentRes]) => {
      setProfile(profileRes.data.data);
      if (paymentRes.data.data) {
        setPaymentStatus(paymentRes.data.data);
      }
      setShowOnboarding(false);
    }).catch(e => console.log(e));
  };

  useEffect(() => { fetchStatus(); }, []);

  const assigned = profile?.unit;

  return (
    <div className="animate-slide-up space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Home</h1>
        <p className="text-gray-500 mt-1">Your current rental assignment and status</p>
      </div>

      {assigned ? (
        <>
          {/* Hero Assignment Card */}
          <div className="rounded-2xl overflow-hidden shadow-lg border border-primary-100">
            <div className="bg-gradient-to-br from-primary-600 to-indigo-700 p-5 sm:p-6 text-white">
              <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                  <h2 className="text-[10px] font-bold uppercase tracking-widest text-primary-200 mb-1 opacity-80">Owner: {profile.ownerName || 'Unknown'}</h2>
                  <h3 className="text-2xl font-extrabold mb-1">{profile.property?.propertyName}</h3>
                  <p className="text-primary-200 flex items-center gap-1.5 text-xs"><FiMapPin size={12}/> <span className="font-semibold">{profile.property?.city || 'Property Details'}</span></p>
                  <div className="flex items-center gap-2 mt-2.5 text-primary-100">
                    <p className="border border-white/20 bg-white/10 px-3 py-1 rounded-lg text-sm">Unit: <span className="font-bold text-white">{profile.unit?.unitLabel}</span></p>
                    {profile.unit?.roomType && (
                        <span className="bg-white/20 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg border border-white/10 uppercase tracking-widest shadow-sm backdrop-blur-sm">
                            {profile.unit.roomType}
                        </span>
                    )}
                  </div>
                </div>
                <div className={`flex flex-col items-end gap-3`}>
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold shadow-sm ${profile.isPrimary ? 'bg-emerald-400/30 text-emerald-100 border border-emerald-400/20' : 'bg-white/20 text-white border border-white/20'}`}>
                      {profile.isPrimary ? <FiCheckCircle size={16}/> : <FiXCircle size={16}/>}
                      {profile.isPrimary ? 'Primary Tenant' : 'Standard Tenant'}
                    </div>
                </div>
              </div>
            </div>
            <div className="bg-white px-8 py-5 grid grid-cols-2 sm:grid-cols-3 gap-6">
              <div>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-1">Tenant ID</p>
                <p className="text-xl font-bold text-gray-900 font-mono tracking-wide">{profile.tenantUniqueId || 'N/A'}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Full Name</p>
                <p className="text-xl font-bold text-gray-900 truncate" title={profile.name}>{profile.name || '—'}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Monthly Rent</p>
                <p className="text-xl font-extrabold text-emerald-600">₹{profile.unit?.rent?.toLocaleString('en-IN') || '—'}</p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { 
                  to: '/tenant/payment', 
                  disabled: paymentStatus && !paymentStatus.paymentEnabled,
                  emoji: '💳', 
                  label: 'Pay Rent', 
                  desc: (paymentStatus && !paymentStatus.paymentEnabled && paymentStatus.nextDueDate) 
                          ? `Available ${new Date(paymentStatus.nextDueDate).toLocaleDateString('en-IN')}` 
                          : 'Submit rent payment' 
                },
                { to: '/tenant/rent-history', disabled: false, emoji: '🕐', label: 'Rent History', desc: 'View past payments' },
                { to: '/tenant/complaints', disabled: false, emoji: '📝', label: 'Complaint', desc: 'Raise an issue' },
              ].map(({ to, disabled, emoji, label, desc }) => (
                <div key={label}>
                  {disabled ? (
                    <div className="flex flex-col items-center gap-3 p-5 bg-gray-50 rounded-2xl border border-gray-100/50 shadow-sm text-center opacity-70 cursor-not-allowed h-full">
                      <span className="text-3xl grayscale">{emoji}</span>
                      <div>
                        <p className="text-sm font-bold text-gray-500">{label}</p>
                        <p className="text-xs text-amber-600 font-semibold mt-1">{desc}</p>
                      </div>
                    </div>
                  ) : (
                    <Link
                      to={to}
                      className="flex flex-col items-center gap-3 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:-translate-y-1 hover:shadow-md hover:border-primary-100 transition-all duration-300 text-center group h-full"
                    >
                      <span className="text-3xl group-hover:scale-110 transition-transform">{emoji}</span>
                      <div>
                        <p className="text-sm font-bold text-gray-800">{label}</p>
                        <p className="text-xs text-gray-500">{desc}</p>
                      </div>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      ) : !showOnboarding ? (
        /* Empty State / Onboarding CTA */
        <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-16 text-center flex flex-col items-center">
          <div className="w-20 h-20 bg-primary-50 rounded-full flex items-center justify-center mb-6">
            <FiHome size={36} className="text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">You're not assigned yet</h2>
          <p className="text-gray-500 max-w-sm mb-8">Get started by linking your owner code and selecting your property and unit.</p>
          <button
            onClick={() => setShowOnboarding(true)}
            className="flex items-center gap-2 px-8 py-3.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold shadow-lg shadow-primary-500/30 hover:-translate-y-0.5 transition-all"
          >
            🚀 Start Onboarding
          </button>
        </div>
      ) : null}

      {showOnboarding && <TenantOnboarding onComplete={fetchStatus} />}
    </div>
  );
};

export default Dashboard;
