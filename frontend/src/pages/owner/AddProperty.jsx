import React, { useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const AddProperty = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        propertyName: '',
        propertyType: 'RESIDENTIAL',
        addressLine1: '',
        addressLine2: '',
        area: '',
        city: '',
        state: '',
        pincode: '',
        landmark: '',
        description: '',
        isActive: true
    });

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/owner/properties', formData);
            toast.success("Property added successfully!");
            navigate('/owner/properties');
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to add property");
        }
    };

    const inputCls = "w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:ring-4 focus:ring-primary-50 focus:border-primary-500 outline-none transition-all bg-white shadow-sm";
    const labelCls = "block text-sm font-semibold text-gray-700 mb-1.5";

    return (
        <div className="max-w-3xl animate-slide-up">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Add New Property</h1>
                    <p className="text-gray-500 mt-1">Fill in the details below to list your property</p>
                </div>
                <button type="button" onClick={() => navigate('/owner/properties')} className="text-sm font-semibold text-gray-500 hover:text-primary-600 flex items-center gap-1 transition">
                    ← Back
                </button>
            </div>

            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                        <label className={labelCls}>Property Name</label>
                        <input name="propertyName" required placeholder="e.g. Sunrise Apartments" value={formData.propertyName} onChange={handleChange} className={inputCls} />
                    </div>
                    <div>
                        <label className={labelCls}>Property Type</label>
                        <select name="propertyType" value={formData.propertyType} onChange={handleChange} className={inputCls}>
                            <option value="RESIDENTIAL">🏠 Residential</option>
                            <option value="PG">🛏 PG / Hostel</option>
                            <option value="COMMERCIAL">🏪 Commercial (Shop)</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                        <label className={labelCls}>Address Line 1</label>
                        <input name="addressLine1" required placeholder="Street / Building" value={formData.addressLine1} onChange={handleChange} className={inputCls} />
                    </div>
                    <div>
                        <label className={labelCls}>Address Line 2 <span className="text-gray-400 font-normal">(Optional)</span></label>
                        <input name="addressLine2" placeholder="Floor, Apt, etc." value={formData.addressLine2} onChange={handleChange} className={inputCls} />
                    </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                        <label className={labelCls}>Area</label>
                        <input name="area" required placeholder="Koramangala" value={formData.area} onChange={handleChange} className={inputCls} />
                    </div>
                    <div>
                        <label className={labelCls}>City</label>
                        <input name="city" required placeholder="Bengaluru" value={formData.city} onChange={handleChange} className={inputCls} />
                    </div>
                    <div>
                        <label className={labelCls}>State</label>
                        <input name="state" required placeholder="Karnataka" value={formData.state} onChange={handleChange} className={inputCls} />
                    </div>
                    <div>
                        <label className={labelCls}>Pincode</label>
                        <input name="pincode" required placeholder="560034" value={formData.pincode} onChange={handleChange} className={inputCls} />
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-5">
                    <div>
                        <label className={labelCls}>Landmark <span className="text-gray-400 font-normal">(Optional)</span></label>
                        <input name="landmark" placeholder="Near Metro Station" value={formData.landmark} onChange={handleChange} className={inputCls} />
                    </div>
                </div>

                <div>
                    <label className={labelCls}>Description <span className="text-gray-400 font-normal">(Optional)</span></label>
                    <textarea name="description" placeholder="Brief overview of the property..." value={formData.description} onChange={handleChange} className={inputCls} rows="3"></textarea>
                </div>

                <button type="submit" className="w-full bg-primary-600 text-white font-bold py-3.5 rounded-xl hover:bg-primary-700 hover:-translate-y-0.5 transition-all shadow-lg shadow-primary-500/30 mt-2">
                    Save Property
                </button>
            </form>
        </div>
    );
};
export default AddProperty;

