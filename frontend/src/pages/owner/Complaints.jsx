import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import ImageModal from '../../components/ImageModal';

const Complaints = () => {
    const [complaints, setComplaints] = useState([]);

    const fetchComplaints = () => {
        api.get('/complaints/owner').then(res => setComplaints(res.data.data)).catch(console.error);
    }

    useEffect(() => {
        fetchComplaints();
    }, []);

    const handleStatusUpdate = async (id, status) => {
        try {
            await api.put(`/complaints/owner/${id}/status?status=${status}`);
            toast.success("Complaint status updated!");
            fetchComplaints();
        } catch(e) {
            toast.error("Failed to update complaint");
        }
    };

    const [selectedImage, setSelectedImage] = useState(null);

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Manage Tenant Complaints</h2>
            <div className="grid gap-6">
                {complaints.map(c => (
                    <div key={c.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                        <div className="md:col-span-2">
                            <span className="text-xs text-gray-500 font-bold uppercase track-wide block mb-1">{c.propertyName} - {c.unitLabel} </span>
                            <p className="font-semibold text-gray-800 mb-2">{c.description}</p>
                            <p className="text-sm text-gray-500">Filed by: {c.tenantName}</p>
                        </div>
                        <div>
                            {c.imageBase64 ? (
                                <img 
                                    src={`data:image/png;base64,${c.imageBase64}`} 
                                    alt="Proof" 
                                    className="w-24 h-24 object-cover rounded border cursor-pointer hover:opacity-80 transition"
                                    onClick={() => setSelectedImage(`data:image/png;base64,${c.imageBase64}`)}
                                />
                            ) : (
                                <span className="text-sm text-gray-400 italic">No image provided</span>
                            )}
                        </div>
                        <div className="flex flex-col space-y-2">
                            <span className={`text-center px-3 py-1 rounded text-sm font-bold uppercase
                                ${c.status === 'RESOLVED' ? 'bg-green-100 text-green-700' : 
                                  c.status === 'IN_PROGRESS' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                                {c.status}
                            </span>
                            
                            {c.status !== 'RESOLVED' && (
                                <select 
                                    className="border rounded px-2 py-1 text-sm bg-gray-50" 
                                    value={c.status} 
                                    onChange={(e) => handleStatusUpdate(c.id, e.target.value)}
                                >
                                    <option value="PENDING">PENDING</option>
                                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                                    <option value="RESOLVED">RESOLVED</option>
                                </select>
                            )}
                        </div>
                    </div>
                ))}
                {complaints.length === 0 && <p className="text-gray-500 mt-10 text-center">No active complaints found for your properties.</p>}
            </div>

            {selectedImage && (
                <ImageModal 
                    src={selectedImage} 
                    alt="Complaint Evidence" 
                    onClose={() => setSelectedImage(null)} 
                />
            )}
        </div>
    );
};
export default Complaints;
