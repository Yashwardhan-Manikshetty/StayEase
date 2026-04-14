import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const TenantOnboarding = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [ownerCode, setOwnerCode] = useState('');
  const [properties, setProperties] = useState([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState('');
  const [units, setUnits] = useState([]);
  const [selectedUnitId, setSelectedUnitId] = useState('');

  // Dynamic fields
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('MALE');
  const [address, setAddress] = useState('');
  const [photo, setPhoto] = useState(null);
  const [aadhar, setAadhar] = useState(null);
  const [joiningDate, setJoiningDate] = useState(new Date().toISOString().split('T')[0]);

  const [occupation, setOccupation] = useState('STUDENT');
  const [collegeId, setCollegeId] = useState(null);
  const [jobId, setJobId] = useState(null);

  const [businessName, setBusinessName] = useState('');
  const [gstNo, setGstNo] = useState('');

  const [propType, setPropType] = useState('');

  const handleFetchProperties = async () => {
    try {
      await api.post('/tenant/link-owner', { ownerCode });
      const res = await api.get('/tenant/properties');
      setProperties(res.data.data);
      if (res.data.data.length === 0) toast.error("No properties found for this Owner.");
      else {
        toast.success("Properties fetched!");
        setStep(2);
      }
    } catch (e) {
      toast.error(e.response?.data?.message || 'Error fetching properties');
    }
  };

  const handleFetchUnits = async () => {
    try {
      const res = await api.get(`/tenant/properties/${selectedPropertyId}/units`);
      setUnits(res.data.data);
      if (res.data.data.length === 0) toast.error("No available units right now.");
      else {
        const prop = properties.find(p => p.id === parseInt(selectedPropertyId));
        setPropType(prop.propertyType);
        setStep(3);
      }
    } catch (e) {
      toast.error(e.response?.data?.message || 'Error fetching units');
    }
  };

  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('ownerCode', ownerCode);
      formData.append('unitId', selectedUnitId);
      formData.append('age', age);
      formData.append('gender', gender);
      formData.append('address', address);
      formData.append('joiningDate', joiningDate);
      if (photo) formData.append('photo', photo);
      if (aadhar) formData.append('aadhar', aadhar);

      if (propType === 'COMMERCIAL') {
        formData.append('businessName', businessName);
        formData.append('gstNo', gstNo);
      } else {
        formData.append('occupation', occupation);
        if (occupation === 'STUDENT' && collegeId) formData.append('collegeId', collegeId);
        if (occupation === 'WORKER' && jobId) formData.append('jobId', jobId);
      }

      await api.post('/tenant/profile/complete', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success("Profile completed successfully!");
      onComplete();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Submission failed');
    }
  };

  const inputCls = "w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-50 focus:border-primary-500 outline-none transition-all bg-white shadow-sm";
  const labelCls = "block text-sm font-semibold text-gray-700 mb-1.5";
  const fileCls = "w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 border border-gray-200 rounded-xl p-1 cursor-pointer";

  const steps = ['Owner Code', 'Pick Property', 'Pick Unit', 'Your Profile'];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 max-w-2xl mx-auto mt-6 overflow-hidden animate-slide-up">
      <div className="bg-gradient-to-r from-primary-600 to-indigo-700 px-8 py-6 text-white">
        <h3 className="text-xl font-extrabold mb-4">Tenant Onboarding</h3>
        <div className="flex items-center gap-0">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center flex-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold flex-shrink-0 transition-all ${step > i + 1 ? 'bg-emerald-400 text-white' : step === i + 1 ? 'bg-white text-primary-700' : 'bg-white/20 text-white/60'}`}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <div className="flex-1 flex flex-col items-center">
                <span className={`text-xs font-semibold mt-1 ${step === i + 1 ? 'text-white' : 'text-white/50'}`}>{s}</span>
              </div>
              {i < steps.length - 1 && <div className={`flex-1 h-0.5 ${step > i + 1 ? 'bg-emerald-400' : 'bg-white/20'}`}></div>}
            </div>
          ))}
        </div>
      </div>

      <div className="p-8 space-y-5">
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <label className={labelCls}>Enter your Owner's Code</label>
              <input className={inputCls} placeholder="e.g. RAJESH-1234" value={ownerCode} onChange={e => setOwnerCode(e.target.value)} />
              <p className="text-xs text-gray-400 mt-1.5">Your owner will share this unique code with you</p>
            </div>
            <button onClick={handleFetchProperties} disabled={!ownerCode} className="w-full py-3.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white font-bold rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-primary-500/30">
              Find Properties →
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <label className={labelCls}>Select Your Property</label>
              <div className="space-y-3 mt-2">
                {properties.map(p => (
                  <label key={p.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedPropertyId == p.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                    <input type="radio" name="property" value={p.id} checked={selectedPropertyId == p.id} onChange={e => setSelectedPropertyId(e.target.value)} className="accent-primary-600" />
                    <div>
                      <p className="font-bold text-gray-900">{p.propertyName}</p>
                      <p className="text-xs text-gray-500">{p.propertyType} · {p.city}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
            <button onClick={handleFetchUnits} disabled={!selectedPropertyId} className="w-full py-3.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white font-bold rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-primary-500/30">
              View Available Units →
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <label className={labelCls}>Select Available Unit</label>
              <div className="space-y-3 mt-2">
                {units.map(u => (
                  <label key={u.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedUnitId == u.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                    <input type="radio" name="unit" value={u.id} checked={selectedUnitId == u.id} onChange={e => setSelectedUnitId(e.target.value)} className="accent-primary-600" />
                    <div className="flex-1">
                      <p className="font-bold text-gray-900">{u.unitLabel}</p>
                      <p className="text-xs text-gray-500">Rent: ₹{u.rent?.toLocaleString('en-IN')} / month</p>
                    </div>
                    <span className="text-xs font-bold bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">Available</span>
                  </label>
                ))}
              </div>
            </div>
            <button onClick={() => setStep(4)} disabled={!selectedUnitId} className="w-full py-3.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white font-bold rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-primary-500/30">
              Proceed to Profile →
            </button>
          </div>
        )}

        {step === 4 && (
          <form onSubmit={handleSubmitProfile} className="space-y-5">
            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>Age</label>
                <input type="number" required className={inputCls} placeholder="e.g. 22" value={age} onChange={e => setAge(e.target.value)} />
              </div>
              <div>
                <label className={labelCls}>Gender</label>
                <select required className={inputCls} value={gender} onChange={e => setGender(e.target.value)}>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className={labelCls}>Permanent Address</label>
              <input required className={inputCls} placeholder="Your full address" value={address} onChange={e => setAddress(e.target.value)} />
            </div>

            <div>
              <label className={labelCls}>Joining Date (Move-in Date)</label>
              <input type="date" required className={inputCls} value={joiningDate} onChange={e => setJoiningDate(e.target.value)} />
              <p className="text-xs text-gray-400 mt-1.5">This date will be your fixed monthly rent payment cycle (30 days from this date).</p>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>Your Photo <span className="text-red-500">*</span></label>
                <input type="file" required accept="image/*" className={fileCls} onChange={e => setPhoto(e.target.files[0])} />
              </div>
              <div>
                <label className={labelCls}>Aadhar Document <span className="text-red-500">*</span></label>
                <input type="file" required accept="image/*,application/pdf" className={fileCls} onChange={e => setAadhar(e.target.files[0])} />
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
              {propType === 'COMMERCIAL' ? (
                <div className="space-y-4">
                  <h4 className="font-bold text-gray-700">🏪 Commercial Details</h4>
                  <div>
                    <label className={labelCls}>Business Name</label>
                    <input className={inputCls} placeholder="Your business name" value={businessName} onChange={e => setBusinessName(e.target.value)} />
                  </div>
                  <div>
                    <label className={labelCls}>GST Number <span className="text-gray-400 font-normal">(Optional)</span></label>
                    <input className={inputCls} placeholder="22AAAAA0000A1Z5" value={gstNo} onChange={e => setGstNo(e.target.value)} />
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <h4 className="font-bold text-gray-700">💼 Occupation Details</h4>
                  <div>
                    <label className={labelCls}>Occupation</label>
                    <select required className={inputCls} value={occupation} onChange={e => setOccupation(e.target.value)}>
                      <option value="STUDENT">🎓 Student</option>
                      <option value="WORKER">💼 Worker</option>
                      <option value="OTHER">👤 Other</option>
                    </select>
                  </div>
                  {occupation === 'STUDENT' && (
                    <div>
                      <label className={labelCls}>College ID <span className="text-red-500">*</span></label>
                      <input type="file" className={fileCls} onChange={e => setCollegeId(e.target.files[0])} />
                    </div>
                  )}
                  {occupation === 'WORKER' && (
                    <div>
                      <label className={labelCls}>Job ID / Offer Letter <span className="text-red-500">*</span></label>
                      <input type="file" className={fileCls} onChange={e => setJobId(e.target.files[0])} />
                    </div>
                  )}
                </div>
              )}
            </div>

            <button type="submit" className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-emerald-500/30">
              🎉 Complete Registration
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default TenantOnboarding;
