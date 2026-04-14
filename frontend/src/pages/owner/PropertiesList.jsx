import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiHome, FiMapPin, FiCheckCircle, FiXCircle, FiChevronDown, FiChevronUp, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const typeColors = {
  RESIDENTIAL: 'bg-blue-50 text-blue-700',
  PG: 'bg-violet-50 text-violet-700',
  COMMERCIAL: 'bg-amber-50 text-amber-700',
};

const PropertiesList = () => {
  const [properties, setProperties] = useState([]);
  const [expandedPropertyId, setExpandedPropertyId] = useState(null);
  const [unitsMap, setUnitsMap] = useState({}); // { propertyId: [units] }
  const [loadingUnits, setLoadingUnits] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/owner/properties').then(res => setProperties(res.data.data)).catch(console.error);
  }, []);

  const toggleUnits = async (propertyId) => {
    if (expandedPropertyId === propertyId) {
      setExpandedPropertyId(null);
      return;
    }

    setExpandedPropertyId(propertyId);

    // Fetch units if not already in cache
    if (!unitsMap[propertyId]) {
      setLoadingUnits(true);
      try {
        const res = await api.get(`/owner/properties/${propertyId}/units`);
        setUnitsMap(prev => ({ ...prev, [propertyId]: res.data.data || [] }));
      } catch (err) {
        console.error("Failed to fetch units", err);
      } finally {
        setLoadingUnits(false);
      }
    }
  };

  const handleDeleteProperty = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this property? All units and active listings will be hidden.")) return;
    
    try {
        await api.delete(`/owner/properties/${id}`);
        toast.success("Property deleted");
        setProperties(properties.filter(p => p.id !== id));
    } catch (err) {
        toast.error(err.response?.data?.message || "Deletion failed");
    }
  };

  const handleDeleteUnit = async (e, propertyId, unitId) => {
    e.stopPropagation();
    if (!window.confirm("Delete this unit? It will be removed from all active views.")) return;
    
    try {
        await api.delete(`/owner/units/${unitId}`);
        toast.success("Unit deleted");
        setUnitsMap(prev => ({
            ...prev,
            [propertyId]: prev[propertyId].filter(u => u.id !== unitId)
        }));
    } catch (err) {
        toast.error(err.response?.data?.message || "Deletion failed");
    }
  };

  return (
    <div className="animate-slide-up space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Properties & Units</h1>
          <p className="text-gray-500 mt-1">{properties.length} propert{properties.length === 1 ? 'y' : 'ies'} listed</p>
        </div>
        <button
          onClick={() => navigate('/owner/properties/add')}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-bold transition-all hover:-translate-y-0.5 shadow-lg shadow-primary-500/30"
        >
          <FiPlus size={16} /> Add Property
        </button>
      </div>

      {properties.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-16 text-center">
          <FiHome className="text-gray-300 mx-auto mb-4" size={48} />
          <h3 className="text-lg font-bold text-gray-600 mb-2">No properties yet</h3>
          <p className="text-gray-400 mb-6">Add your first property to get started.</p>
          <button onClick={() => navigate('/owner/properties/add')} className="px-6 py-2.5 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition">
            + Add Property
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-start">
          {properties.map(p => {
            const isExpanded = expandedPropertyId === p.id;
            const units = unitsMap[p.id] || [];

            return (
              <div
                key={p.id}
                className={`group bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col gap-4 ${isExpanded ? 'ring-2 ring-primary-500 ring-offset-2 md:col-span-2 xl:col-span-3' : ''}`}
              >
                {/* Card Header & Main Info */}
                <div className="cursor-pointer" onClick={() => toggleUnits(p.id)}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-extrabold text-gray-900 text-lg leading-tight">{p.propertyName}</h3>
                      <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full mt-1.5 ${typeColors[p.propertyType] || 'bg-gray-100 text-gray-600'}`}>
                        {p.propertyType}
                      </span>
                    </div>
                    <div className="flex flex-col items-end gap-2 text-xs font-bold">
                       <button 
                         onClick={(e) => handleDeleteProperty(e, p.id)}
                         className="p-1.5 text-red-500 bg-red-50 hover:bg-red-500 hover:text-white rounded-lg transition-all"
                         title="Delete Property"
                       >
                         <FiTrash2 size={14} />
                       </button>
                      <div className="text-primary-600 flex items-center gap-1">
                        {isExpanded ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
                        {isExpanded ? 'Hide Units' : 'View Units'}
                      </div>
                    </div>
                  </div>

                  {/* Address */}
                  <p className="text-sm text-gray-500 flex items-start gap-1.5 mt-3">
                    <FiMapPin className="text-gray-400 mt-0.5 flex-shrink-0" size={14} />
                    {[p.addressLine1, p.city, p.state].filter(Boolean).join(', ')}
                  </p>
                </div>

                {/* Sub-Units List (Expanded State) */}
                {isExpanded && (
                  <div className="mt-4 pt-6 border-t border-gray-100 animate-slide-up">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                        <FiHome size={16} /> Units List
                      </h4>
                      <button
                        onClick={() => navigate(`/owner/properties/${p.id}/units/add`)}
                        className="text-xs font-bold bg-primary-50 text-primary-600 px-3 py-1.5 rounded-lg hover:bg-primary-100 transition"
                      >
                        + Add New Unit
                      </button>
                    </div>

                    {loadingUnits ? (
                      <div className="py-8 text-center text-gray-400">
                        <div className="w-6 h-6 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-2"></div>
                        <p className="text-xs">Loading units...</p>
                      </div>
                    ) : units.length === 0 ? (
                      <div className="py-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                        <p className="text-sm text-gray-400">No units added to this property yet.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {units.map(u => (
                          <div key={u.id} className="p-4 rounded-xl border border-gray-100 bg-gray-50 hover:bg-white hover:shadow-md transition-all relative group/unit">
                            <button 
                                onClick={(e) => handleDeleteUnit(e, p.id, u.id)}
                                className="absolute top-2 right-2 p-1.5 opacity-0 group-hover/unit:opacity-100 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                title="Delete Unit"
                            >
                                <FiTrash2 size={12} />
                            </button>
                            <div className="flex justify-between items-start mb-2 pr-6">
                              <span className="font-bold text-gray-900">{u.unitLabel}</span>
                              <span className={`text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full ${u.isOccupied ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                {u.isOccupied ? 'Occupied' : 'Vacant'}
                              </span>
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs text-gray-500 font-medium flex justify-between items-center">
                                <span>Type: {u.unitType}</span>
                                {u.roomType && <span className="bg-primary-100 text-primary-700 px-2 py-0.5 rounded text-[9px] font-bold uppercase">{u.roomType}</span>}
                              </p>
                              <p className="text-xs text-gray-500 font-medium">Rent: ₹{u.rent?.toLocaleString('en-IN')}</p>
                              {u.depositAmount > 0 && (
                                <p className="text-xs text-emerald-600 font-semibold">Deposit: ₹{u.depositAmount?.toLocaleString('en-IN')}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Footer Action (Visible when NOT expanded) */}
                {!isExpanded && (
                  <div className="border-t border-gray-100 pt-4 flex gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/owner/properties/${p.id}/units/add`); }}
                      className="flex-1 text-sm font-bold py-2 rounded-xl border border-primary-200 text-primary-600 hover:bg-primary-50 transition"
                    >
                      + Add Unit
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PropertiesList;

