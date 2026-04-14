import React, { useState, useEffect, useContext } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';
import { FiUser, FiMail, FiPhone, FiKey } from 'react-icons/fi';

const OwnerProfile = () => {
    const { user } = useContext(AuthContext);
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        phone: '',
        ownerCode: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await api.get('/owner/profile');
            setProfile(res.data.data);
        } catch (err) {
            toast.error("Failed to load profile");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await api.put('/owner/profile', profile);
            setProfile(res.data.data);
            toast.success("Profile updated successfully!");
        } catch (err) {
            toast.error(err.response?.data?.message || "Update failed");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
    );

    return (
        <div className="max-w-2xl animate-slide-up">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-8 py-10 text-white">
                    <h1 className="text-3xl font-bold">My Profile</h1>
                    <p className="text-primary-100 mt-2">Manage your personal information and contact details</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Name */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                <FiUser className="text-gray-400" /> Full Name
                            </label>
                            <input
                                type="text"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-50 focus:border-primary-500 outline-none transition-all shadow-sm"
                                value={profile.name}
                                onChange={e => setProfile({...profile, name: e.target.value})}
                                required
                            />
                        </div>

                        {/* Owner Code (Readonly) */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                <FiKey className="text-gray-400" /> Owner Code
                            </label>
                            <input
                                type="text"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 font-mono font-bold tracking-widest outline-none cursor-not-allowed shadow-sm"
                                value={profile.ownerCode}
                                readOnly
                            />
                        </div>

                        {/* Email */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                <FiMail className="text-gray-400" /> Email Address
                            </label>
                            <input
                                type="email"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-50 focus:border-primary-500 outline-none transition-all shadow-sm"
                                value={profile.email}
                                onChange={e => setProfile({...profile, email: e.target.value})}
                                required
                            />
                        </div>

                        {/* Phone */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                <FiPhone className="text-gray-400" /> Phone Number
                            </label>
                            <input
                                type="text"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-50 focus:border-primary-500 outline-none transition-all shadow-sm"
                                value={profile.phone}
                                onChange={e => setProfile({...profile, phone: e.target.value})}
                                required
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex items-center justify-end border-t border-gray-50">
                        <button
                            type="submit"
                            disabled={saving}
                            className={`px-8 py-3.5 bg-primary-600 text-white font-bold rounded-xl shadow-lg shadow-primary-500/30 hover:bg-primary-700 hover:-translate-y-0.5 transition-all active:translate-y-0 ${saving ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {saving ? 'Saving Changes...' : 'Save Profile'}
                        </button>
                    </div>
                </form>
            </div>
            
            <div className="mt-6 bg-amber-50 border border-amber-100 rounded-xl p-4 flex gap-3 text-amber-800">
                <FiKey className="mt-1 flex-shrink-0" />
                <p className="text-sm leading-relaxed">
                    <span className="font-bold">Note:</span> Your Owner Code is uniquely assigned and cannot be changed. This code is used by tenants to link to your properties.
                </p>
            </div>
        </div>
    );
};

export default OwnerProfile;
