import React, { useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';

const AddUnit = () => {
    const navigate = useNavigate();
    const { propertyId } = useParams();
    const [formData, setFormData] = useState({
        unitType: 'ROOM',
        unitLabel: '',
        rent: '',
        depositAmount: '',
        capacity: '',
        roomType: '',
        isActive: true
    });

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/owner/properties/${propertyId}/units`, formData);
            toast.success("Unit added successfully!");
            navigate('/owner/properties');
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to add unit");
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 flex justify-between items-center">
                Add New Unit to Property
                <button type="button" onClick={() => navigate('/owner/properties')} className="text-sm font-normal text-gray-500 hover:text-gray-800">&larr; Back to Properties</button>
            </h2>

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
                {/* Unit Type & Label */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Unit Type</label>
                        <select name="unitType" value={formData.unitType} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg">
                            <option value="ROOM">RESIDENTIAL ROOM</option>
                            <option value="BED">PG BED</option>
                            <option value="SHOP">COMMERCIAL SHOP</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Unit Label (e.g. A-101)</label>
                        <input name="unitLabel" required value={formData.unitLabel} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" />
                    </div>
                </div>

                {/* Rent & Security Deposit */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Monthly Rent (₹)</label>
                        <input name="rent" type="number" step="0.01" required value={formData.rent} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Security Deposit (₹)</label>
                        <input name="depositAmount" type="number" step="0.01" value={formData.depositAmount} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" placeholder="Leave blank if none" />
                    </div>
                </div>

                {/* Capacity */}
                <div>
                    <label className="block text-sm font-medium mb-1">Capacity (Residential only)</label>
                    <input
                        name="capacity"
                        type="number"
                        disabled={formData.unitType !== 'ROOM'}
                        value={formData.capacity}
                        onChange={handleChange}
                        className={`w-full px-4 py-2 border rounded-lg ${formData.unitType !== 'ROOM' ? 'bg-gray-100' : ''}`}
                        placeholder={formData.unitType !== 'ROOM' ? 'Auto-defaults to 1' : 'e.g. 3'}
                    />
                </div>

                {/* Room Type (Residential only) */}
                {formData.unitType === 'ROOM' && (
                    <div className="animate-fade-in">
                        <label className="block text-sm font-medium mb-1 text-gray-700">Room Type</label>
                        <input
                            name="roomType"
                            value={formData.roomType}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="e.g. 1BHK, 2BHK, 1RK"
                        />
                        <p className="text-[10px] text-gray-400 mt-1 italic">Enter the house configuration manually.</p>
                    </div>
                )}

                {/* Active toggle */}
                <div className="flex items-center mt-4">
                    <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleChange} className="mr-2 h-4 w-4" />
                    <label className="text-sm font-medium">Unit is Active and available for rent</label>
                </div>

                <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition mt-6">Create Unit</button>
            </form>
        </div>
    );
};
export default AddUnit;
