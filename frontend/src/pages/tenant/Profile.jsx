import React, { useState, useEffect, useContext } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';
import { FiUser, FiMail, FiPhone, FiHome, FiBriefcase, FiFileText, FiCamera, FiUsers, FiEye, FiTrash2, FiPlus } from 'react-icons/fi';
import ImageModal from '../../components/ImageModal';
import AddCoOccupantModal from '../../components/AddCoOccupantModal';

const TenantProfile = () => {
    const { user } = useContext(AuthContext);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [isAddCoOccupantOpen, setAddCoOccupantOpen] = useState(false);
    
    // File states
    const [files, setFiles] = useState({
        photo: null,
        aadhar: null,
        collegeId: null,
        jobId: null
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await api.get('/tenant/profile');
            setProfile(res.data.data);
        } catch (err) {
            toast.error("Failed to load profile");
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e, type) => {
        setFiles({ ...files, [type]: e.target.files[0] });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        
        const formData = new FormData();
        formData.append('name', profile.name);
        formData.append('age', profile.age);
        formData.append('gender', profile.gender);
        formData.append('address', profile.address);
        formData.append('occupation', profile.occupation);
        
        if (profile.businessName) formData.append('businessName', profile.businessName);
        if (profile.gstNo) formData.append('gstNo', profile.gstNo);

        if (files.photo) formData.append('photo', files.photo);
        if (files.aadhar) formData.append('aadhar', files.aadhar);
        if (files.collegeId) formData.append('collegeId', files.collegeId);
        if (files.jobId) formData.append('jobId', files.jobId);

        try {
            const res = await api.post('/tenant/profile/update', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setProfile(res.data.data);
            setFiles({ photo: null, aadhar: null, collegeId: null, jobId: null });
            toast.success("Profile updated successfully!");
        } catch (err) {
            toast.error(err.response?.data?.message || "Update failed");
        } finally {
            setSaving(false);
        }
    };

    const handleRemoveCoOccupant = async (id) => {
        if (!window.confirm("Are you sure you want to remove this co-occupant?")) return;
        try {
            const res = await api.delete(`/tenant/profile/co-occupants/${id}`);
            toast.success("Co-occupant removed");
            setProfile(res.data.data);
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to remove co-occupant");
        }
    };

    const handleDeactivate = async () => {
        if (!window.confirm("WARNING: Are you sure you want to delete your account? This action cannot be undone and will permanently remove your access.")) return;
        try {
            await api.delete('/tenant/account');
            toast.success("Account deactivated successfully");
            // Hard reload to route back to login via AuthContext state refresh
            window.location.href = '/';
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to deactivate account");
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
    );

    return (
        <div className="max-w-4xl animate-slide-up pb-12">
            <form onSubmit={handleSubmit}>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-primary-700 to-primary-800 px-8 py-10 text-white flex flex-col md:flex-row items-center gap-6">
                    <div className="relative group shrink-0">
                        <img 
                            src={profile.photoBase64 ? `data:image/png;base64,${profile.photoBase64}` : 'https://via.placeholder.com/150'} 
                            alt="Profile" 
                            className="w-24 h-24 rounded-2xl object-cover border-4 border-white/20 group-hover:border-white/40 transition-all shadow-xl bg-white/10 cursor-pointer"
                            onClick={() => {
                                if (profile.photoBase64) setSelectedImage(`data:image/png;base64,${profile.photoBase64}`);
                            }}
                        />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold flex flex-wrap items-center gap-3">
                            {profile.name}
                            {profile.tenantUniqueId && (
                                <span className="bg-white/20 text-white font-mono text-sm px-2.5 py-1 rounded border border-white/20 uppercase tracking-widest shadow-sm">
                                    ID: {profile.tenantUniqueId}
                                </span>
                            )}
                        </h1>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                            <p className="text-primary-200 flex items-center gap-2">
                                <FiHome className="text-primary-300" /> {profile.property?.propertyName} • {profile.unit?.unitLabel}
                            </p>
                            {profile.unit?.roomType && (
                                <span className="bg-primary-600/30 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/20 uppercase tracking-wider">
                                    {profile.unit.roomType}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-8 space-y-10">
                        {/* Basic Info */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2 border-b border-gray-100 pb-3">
                                <FiUser className="text-primary-600" /> Basic Information
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-gray-700">Full Name</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-50 focus:border-primary-500 outline-none transition-all shadow-sm"
                                        value={profile.name}
                                        onChange={e => setProfile({...profile, name: e.target.value})}
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-gray-700">Age</label>
                                    <input
                                        type="number"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-50 focus:border-primary-500 outline-none transition-all shadow-sm"
                                        value={profile.age}
                                        onChange={e => setProfile({...profile, age: e.target.value})}
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-gray-700">Gender</label>
                                    <select
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-50 focus:border-primary-500 outline-none transition-all shadow-sm"
                                        value={profile.gender}
                                        onChange={e => setProfile({...profile, gender: e.target.value})}
                                    >
                                        <option value="MALE">Male</option>
                                        <option value="FEMALE">Female</option>
                                        <option value="OTHER">Other</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-gray-700">Email (Read-only)</label>
                                    <input
                                        type="email"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 outline-none shadow-sm cursor-not-allowed"
                                        value={profile.email}
                                        readOnly
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-gray-700">Security Deposit Paid</label>
                                    <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-emerald-50 text-emerald-700 font-bold outline-none shadow-sm cursor-default">
                                        ₹{profile.depositPaid?.toLocaleString('en-IN') || '0'}
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Address & Occupation */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2 border-b border-gray-100 pb-3">
                                <FiBriefcase className="text-primary-600" /> Professional Details
                            </h2>
                            <div className="space-y-6">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-gray-700">Permanent Address</label>
                                    <textarea
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-50 focus:border-primary-500 outline-none transition-all shadow-sm h-24 resize-none"
                                        value={profile.address}
                                        onChange={e => setProfile({...profile, address: e.target.value})}
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-semibold text-gray-700">Occupation</label>
                                        <select
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 outline-none shadow-sm cursor-not-allowed"
                                            value={profile.occupation}
                                            disabled
                                        >
                                            <option value="STUDENT">Student</option>
                                            <option value="WORKER">Worker</option>
                                            <option value="BUSINESS">Business</option>
                                        </select>
                                        <p className="text-[10px] text-gray-400 mt-1 italic">Contact owner to change occupation type</p>
                                    </div>
                                    {profile.occupation === 'BUSINESS' ? (
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-semibold text-gray-700">GST Number</label>
                                            <input
                                                type="text"
                                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-50 focus:border-primary-500 outline-none transition-all shadow-sm"
                                                value={profile.gstNo || ''}
                                                onChange={e => setProfile({...profile, gstNo: e.target.value})}
                                                pattern="^[A-Za-z0-9]{15}$"
                                                title="GST Number must be exactly 15 alphanumeric characters"
                                            />
                                        </div>
                                    ) : (
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-semibold text-gray-700">Contact Number</label>
                                            <input
                                                type="text"
                                                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 outline-none shadow-sm cursor-not-allowed"
                                                value={profile.contactNo}
                                                disabled
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* Documents */}
                        <section>
                            <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2 border-b border-gray-100 pb-3">
                                <FiFileText className="text-primary-600" /> Verification Documents
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Photo Update */}
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <label className="text-sm font-semibold text-gray-700">Profile Photo</label>
                                        {profile.photoBase64 && (
                                            <span 
                                                onClick={() => setSelectedImage(`data:image/jpeg;base64,${profile.photoBase64}`)}
                                                className="text-[10px] bg-green-100 text-green-700 hover:bg-green-200 cursor-pointer px-2 py-0.5 rounded-full font-bold transition-colors"
                                            >
                                                View Uploaded
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-4 border p-4 rounded-xl border-dashed border-gray-200">
                                        <div className="w-16 h-16 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 overflow-hidden">
                                            <FiCamera size={24} />
                                        </div>
                                        <div className="flex-1">
                                            <input type="file" accept="image/*" onChange={e => handleFileChange(e, 'photo')} className="text-xs w-full mb-1" />
                                            <p className="text-[10px] text-gray-400">Update your profile picture</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Aadhar Update */}
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <label className="text-sm font-semibold text-gray-700">Aadhar Card</label>
                                        {profile.aadharBase64 ? (
                                            <span 
                                                onClick={() => setSelectedImage(`data:image/jpeg;base64,${profile.aadharBase64}`)}
                                                className="text-[10px] bg-green-100 text-green-700 hover:bg-green-200 cursor-pointer px-2 py-0.5 rounded-full font-bold transition-colors"
                                            >
                                                View Uploaded
                                            </span>
                                        ) : (
                                            <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-bold">Not Uploaded</span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-4 border p-4 rounded-xl border-dashed border-gray-200">
                                        <div className="w-16 h-16 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 overflow-hidden">
                                            <FiFileText size={24} />
                                        </div>
                                        <div className="flex-1">
                                            <input type="file" accept="image/*" onChange={e => handleFileChange(e, 'aadhar')} className="text-xs w-full mb-1" />
                                            <p className="text-[10px] text-gray-400">Update identity proof</p>
                                        </div>
                                    </div>
                                </div>

                                {/* College ID / Job ID Update (Conditional) */}
                                {(profile.occupation === 'STUDENT' || profile.occupation === 'WORKER') && (
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center">
                                            <label className="text-sm font-semibold text-gray-700">
                                                {profile.occupation === 'STUDENT' ? 'College ID' : 'Job ID'}
                                            </label>
                                            
                                            {(profile.occupation === 'STUDENT' ? profile.collegeIdBase64 : profile.jobIdBase64) ? (
                                                <span 
                                                    onClick={() => {
                                                        const img = profile.occupation === 'STUDENT' ? profile.collegeIdBase64 : profile.jobIdBase64;
                                                        setSelectedImage(`data:image/jpeg;base64,${img}`);
                                                    }}
                                                    className="text-[10px] bg-green-100 text-green-700 hover:bg-green-200 cursor-pointer px-2 py-0.5 rounded-full font-bold transition-colors"
                                                >
                                                    View Uploaded
                                                </span>
                                            ) : (
                                                <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-bold">Not Uploaded</span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-4 border p-4 rounded-xl border-dashed border-gray-200">
                                            <div className="w-16 h-16 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 overflow-hidden">
                                                <FiBriefcase size={24} />
                                            </div>
                                            <div className="flex-1">
                                                <input 
                                                    type="file" 
                                                    accept="image/*" 
                                                    onChange={e => handleFileChange(e, profile.occupation === 'STUDENT' ? 'collegeId' : 'jobId')} 
                                                    className="text-xs w-full mb-1" 
                                                />
                                                <p className="text-[10px] text-gray-400">Update your ID card</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>
                </div>
            </div>

            {/* Save Button - always visible outside the card */}
            <div className="mt-6 flex gap-4">
                <button
                    type="submit"
                    disabled={saving}
                    style={{ backgroundColor: saving ? '#3b5fc0' : '#2563eb', opacity: saving ? 0.7 : 1 }}
                    className="flex-1 py-4 text-white text-base font-bold rounded-2xl shadow-xl transition-all hover:opacity-90 cursor-pointer"
                >
                    {saving ? 'Saving Profile...' : '💾  Save All Changes'}
                </button>
                <button
                    type="button"
                    onClick={handleDeactivate}
                    className="px-6 py-4 bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 text-base font-bold rounded-2xl shadow-sm transition-all"
                >
                    Delete Account
                </button>
            </div>
            </form>

            {/* Co-Occupants Management */}
            {profile.isPrimary && profile.property?.propertyType === 'RESIDENTIAL' && profile.unit && (
                <div className="mt-8 bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden relative group animate-slide-up">
                    <div className="p-8">
                        <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-3">
                            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                <FiUsers className="text-primary-600" /> Co-Occupants
                            </h2>
                            {profile.unit.capacity && (
                                <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                                    Capacity: {(profile.coOccupants?.length || 0) + 1} / {profile.unit.capacity}
                                </span>
                            )}
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {profile.coOccupants?.map(co => (
                                <div key={co.id} className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex justify-between items-center hover:border-primary-200 transition-colors">
                                    <div>
                                        <p className="font-bold text-gray-900 text-sm whitespace-nowrap">{co.name}</p>
                                        <p className="text-xs text-gray-500 mt-0.5">{co.age} yrs • {co.gender?.toLowerCase()}</p>
                                    </div>
                                    <div className="flex gap-2">
                                         <button 
                                             type="button"
                                             onClick={() => setSelectedImage(`data:image/jpeg;base64,${co.aadharBase64}`)}
                                             className="p-1.5 text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
                                             title="View Aadhar"
                                         >
                                            <FiEye size={16} />
                                         </button>
                                         <button 
                                             type="button"
                                             onClick={() => handleRemoveCoOccupant(co.id)}
                                             className="p-1.5 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                                             title="Remove Occupant"
                                         >
                                            <FiTrash2 size={16} />
                                         </button>
                                    </div>
                                </div>
                            ))}
                            
                            {(!profile.unit.capacity || ((profile.coOccupants?.length || 0) + 1) < profile.unit.capacity) && (
                                <button 
                                    type="button"
                                    onClick={() => setAddCoOccupantOpen(true)}
                                    className="p-4 rounded-xl border-2 border-dashed border-gray-200 text-gray-400 font-bold hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50 transition-colors flex flex-col items-center justify-center min-h-[80px]"
                                >
                                    <FiPlus size={24} className="mb-1" />
                                    Add Occupant
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Global Image Modal */}
            {selectedImage && (
                <ImageModal 
                src={selectedImage} 
                alt="Enlarged Profile" 
                onClose={() => setSelectedImage(null)} 
                />
            )}

            <AddCoOccupantModal
                isOpen={isAddCoOccupantOpen}
                onClose={() => setAddCoOccupantOpen(false)}
                onSuccess={(updatedProfile) => setProfile(updatedProfile)}
            />
        </div>
    );
};

export default TenantProfile;
