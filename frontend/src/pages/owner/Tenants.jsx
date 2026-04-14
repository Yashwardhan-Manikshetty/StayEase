import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiUsers, FiTrash2, FiMapPin, FiPhone, FiMail, FiBriefcase, FiUser, FiHome, FiImage, FiTarget, FiFileText, FiExternalLink } from 'react-icons/fi';
import ImageModal from '../../components/ImageModal';

const Tenants = () => {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // States for Image Modal
  const [selectedImage, setSelectedImage] = useState(null);
  
  // State for expanded/detailed view
  // State for expanded/detailed view
  const [expandedTenant, setExpandedTenant] = useState(null);
  const [activeTab, setActiveTab] = useState('ALL');

  const loadTenants = () => {
    api.get('/owner/tenants')
      .then(res => setTenants(res.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadTenants(); }, []);

  const handleRemove = async (e, id) => {
    e.stopPropagation(); // prevent card click
    if (!window.confirm('Are you sure you want to remove this tenant?')) return;
    try {
      await api.delete(`/owner/tenants/${id}`);
      toast.success('Tenant removed successfully');
      loadTenants();
      if (expandedTenant?.id === id) setExpandedTenant(null);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to remove tenant');
    }
  };

  return (
    <div className="animate-slide-up space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Tenants</h1>
          <p className="text-gray-500 mt-1">{tenants.length} active tenant{tenants.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12 text-gray-500">
          <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
        </div>
      ) : tenants.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-16 text-center">
          <FiUsers className="text-gray-300 mx-auto mb-4" size={48} />
          <h3 className="text-lg font-bold text-gray-600">No tenants yet</h3>
          <p className="text-gray-400 mt-2">Tenants will appear here after they link to your owner code.</p>
        </div>
      ) : (
        <>
          {/* Tabs */}
          <div className="flex gap-2 border-b border-gray-100 pb-2 overflow-x-auto">
            {['ALL', 'RESIDENTIAL', 'PG', 'COMMERCIAL'].map(tab => {
                const count = tab === 'ALL' ? tenants.length : tenants.filter(t => t.propertyType === tab).length;
                if(tab !== 'ALL' && count === 0) return null;
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 rounded-t-xl text-sm font-bold transition-colors whitespace-nowrap ${
                      activeTab === tab 
                        ? 'bg-primary-50 text-primary-700 border-b-2 border-primary-600' 
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {tab === 'ALL' ? 'All Tenants' : tab} ({count})
                  </button>
                );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
            {tenants.filter(t => activeTab === 'ALL' || t.propertyType === activeTab).map((t) => (
              <div 
              key={t.id} 
              onClick={() => setExpandedTenant(expandedTenant?.id === t.id ? null : t)}
              className={`bg-white rounded-3xl border transition-all cursor-pointer group ${
                expandedTenant?.id === t.id 
                  ? 'border-primary-400 shadow-md ring-4 ring-primary-50 translate-y-[-2px]' 
                  : 'border-gray-100 shadow-sm hover:border-primary-200 hover:shadow-md hover:-translate-y-1'
              }`}
            >
              {/* Card Header (Basic Info) */}
              <div className="p-6 pb-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4 flex-1">
                    {/* Photo / Avatar */}
                    <div 
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-primary-700 font-extrabold text-xl flex-shrink-0 bg-cover bg-center shadow-inner relative overflow-hidden"
                      style={t.photoBase64 ? { backgroundImage: `url(data:image/jpeg;base64,${t.photoBase64})` } : { backgroundColor: '#e0e7ff' }}
                      onClick={(e) => {
                        if (t.photoBase64) {
                          e.stopPropagation();
                          setSelectedImage(`data:image/jpeg;base64,${t.photoBase64}`);
                        }
                      }}
                    >
                      {!t.photoBase64 && (t.name || 'T')[0].toUpperCase()}
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-2">
                          <h3 className="text-lg font-extrabold text-gray-900 group-hover:text-primary-700 transition-colors line-clamp-1">{t.name}</h3>
                          {t.tenantUniqueId && (
                            <span className="bg-gray-100 text-gray-700 font-mono text-[10px] px-1.5 py-0.5 rounded border border-gray-200 uppercase">
                                {t.tenantUniqueId}
                            </span>
                          )}
                      </div>
                      <p className="text-sm font-medium text-gray-500 flex items-center gap-1.5 mt-0.5 line-clamp-1">
                        <FiMapPin size={12} className="text-gray-400 flex-shrink-0" />
                        {t.propertyName || 'Unassigned'}
                      </p>
                    </div>
                  </div>
                  
                  {/* Primary Badge */}
                  {t.isPrimary !== undefined && (
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black tracking-wider uppercase ${t.isPrimary ? 'bg-primary-100 text-primary-700 ring-1 ring-primary-200' : 'bg-gray-100 text-gray-500'}`}>
                      {t.isPrimary ? 'Primary' : 'Standard'}
                    </span>
                  )}
                </div>
              </div>

              {/* Minimal Info (Always Visible) */}
              <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-50 flex flex-col gap-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-gray-500"><FiPhone size={14}/> {t.contactNo || '—'}</span>
                  <span className="font-bold text-gray-700">Unit: {t.unitLabel || '—'}</span>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedTenant?.id === t.id && (
                <div className="px-6 py-5 bg-white border-t border-primary-100 animate-slide-up space-y-4 rounded-b-3xl">
                  
                  <div className="flex flex-col gap-2">
                    {/* Personal Info */}
                    <div className="grid grid-cols-2 gap-2 bg-gray-50/60 p-2.5 rounded-xl border border-gray-100/80">
                       <div>
                         <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-0.5"><FiUser size={10}/> Personal</p>
                         <p className="text-sm font-bold text-gray-800">{t.gender || '—'} • {t.age ? `${t.age} yrs` : '—'}</p>
                       </div>
                       <div>
                         <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-0.5"><FiMail size={10}/> Email</p>
                         <p className="text-sm font-bold text-gray-800 break-all">{t.email || '—'}</p>
                       </div>
                       <div className="col-span-2 pt-2 border-t border-gray-200/50 mt-1">
                         <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-0.5"><FiHome size={10}/> Address</p>
                         <p className="text-sm font-bold text-gray-800 leading-tight">{t.address || 'Not Provided'}</p>
                       </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        {/* Deposit */}
                        <div className="bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100 flex flex-col justify-center">
                            <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5 mb-0.5">Deposit Paid</p>
                            <p className="text-sm font-bold text-emerald-900">₹{(t.depositPaid || 0).toLocaleString('en-IN')}</p>
                        </div>

                        {/* Occupation */}
                        <div className="bg-primary-50/50 p-2.5 rounded-xl border border-primary-100 flex flex-col justify-center">
                            <p className="text-[10px] font-bold text-primary-700 uppercase tracking-wider flex items-center gap-1.5 mb-0.5"><FiBriefcase size={10}/> Occupation</p>
                            <div className="flex flex-col gap-0.5">
                                <p className="text-sm font-bold text-primary-900 line-clamp-1" title={t.businessName || t.occupation}>{t.businessName || t.occupation || 'Not Specified'}</p>
                                {t.gstNo && <p className="text-[10px] font-bold text-primary-700 font-mono tracking-widest">GST: {t.gstNo}</p>}
                            </div>
                        </div>
                    </div>
                  </div>

                  {/* Actions & Documents */}
                  <div className="flex flex-col gap-3 pt-4 border-t border-gray-50">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1"><FiFileText size={10}/> Verification Documents</p>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (t.aadharBase64) setSelectedImage(`data:image/jpeg;base64,${t.aadharBase64}`);
                            else toast.error('No Aadhar uploaded');
                          }}
                          disabled={!t.aadharBase64}
                          className="flex items-center gap-2 px-3 py-2 text-primary-700 bg-primary-50 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-100 rounded-xl font-bold text-xs transition-colors"
                        >
                          <FiImage size={14} /> Aadhar Card
                        </button>
                        
                        {(t.collegeIdBase64 || t.occupation === 'STUDENT') && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (t.collegeIdBase64) setSelectedImage(`data:image/jpeg;base64,${t.collegeIdBase64}`);
                            else toast.error('No College ID uploaded');
                          }}
                          disabled={!t.collegeIdBase64}
                          className="flex items-center gap-2 px-3 py-2 text-indigo-700 bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-100 rounded-xl font-bold text-xs transition-colors"
                        >
                          <FiImage size={14} /> College ID
                        </button>
                        )}

                        {(t.jobIdBase64 || t.occupation === 'WORKER') && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (t.jobIdBase64) setSelectedImage(`data:image/jpeg;base64,${t.jobIdBase64}`);
                            else toast.error('No Job ID uploaded');
                          }}
                          disabled={!t.jobIdBase64}
                          className="flex items-center gap-2 px-3 py-2 text-blue-700 bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-100 rounded-xl font-bold text-xs transition-colors"
                        >
                          <FiImage size={14} /> Job ID
                        </button>
                        )}

                        <button
                          onClick={async (e) => {
                            e.stopPropagation();
                            if (!t.rentAgreementBase64) {
                              toast.error('No rent agreement uploaded by this tenant.');
                              return;
                            }
                            try {
                              const res = await api.get(`/owner/tenants/${t.id}/rent-agreement`, { responseType: 'blob' });
                              const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
                              window.open(url, '_blank');
                            } catch {
                              toast.error('Failed to open rent agreement.');
                            }
                          }}
                          disabled={!t.rentAgreementBase64}
                          className="flex items-center gap-2 px-3 py-2 text-purple-700 bg-purple-50 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-purple-100 rounded-xl font-bold text-xs transition-colors"
                        >
                          <FiFileText size={14} /> Rent Agreement
                        </button>
                    </div>

                    {t.coOccupants && t.coOccupants.length > 0 && (
                        <div className="flex flex-col gap-3 pt-4 border-t border-gray-50 mt-2">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1"><FiUsers size={10}/> Additional Occupants ({t.coOccupants.length})</p>
                            <div className="flex flex-col gap-3 mt-2">
                                {t.coOccupants.map(co => (
                                    <div key={co.id} className="flex items-center justify-between p-3.5 bg-white border border-gray-100 shadow-sm rounded-xl">
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">{co.name}</p>
                                            <p className="text-xs font-semibold text-gray-500 mt-0.5">{co.age} yrs • {co.gender?.toLowerCase()}</p>
                                        </div>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedImage(`data:image/jpeg;base64,${co.aadharBase64}`);
                                            }}
                                            className="px-3 py-2 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-lg whitespace-nowrap text-xs font-bold transition-colors"
                                        >
                                            Aadhar
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end mt-4 pt-4 border-t border-gray-50">
                        <button
                          onClick={(e) => handleRemove(e, t.id)}
                          className="flex items-center gap-1.5 text-red-500 hover:text-white hover:bg-red-500 border border-red-100 hover:border-red-500 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
                        >
                          <FiTrash2 size={13} /> Remove Tenant
                        </button>
                    </div>
                  </div>

                </div>
              )}
            </div>
            ))}
          </div>
        </>
      )}

      {/* Global Image Modal */}
      {selectedImage && (
        <ImageModal 
          src={selectedImage} 
          alt="Enlarged Document" 
          onClose={() => setSelectedImage(null)} 
        />
      )}
    </div>
  );
};

export default Tenants;
