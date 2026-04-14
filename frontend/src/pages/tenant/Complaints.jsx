import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiAlertTriangle, FiPlus, FiImage, FiXCircle, FiCheckCircle, FiClock, FiFileText } from 'react-icons/fi';
import ImageModal from '../../components/ImageModal';

const Complaints = () => {
    const [complaints, setComplaints] = useState([]);
    const [description, setDescription] = useState('');
    const [image, setImage] = useState(null);

    const fetchComplaints = () => {
        api.get('/complaints/tenant').then(res => setComplaints(res.data.data)).catch(console.error);
    };

    useEffect(() => {
        fetchComplaints();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!description) return toast.error("Description is required");

        const formData = new FormData();
        formData.append('description', description);
        if (image) formData.append('image', image);
        try {
            await api.post('/complaints/submit', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success("Complaint filed successfully");
            setDescription('');
            setImage(null);
            fetchComplaints();
        } catch (err) {
            console.error("Complaint Submission Error:", err);
            toast.error(err.response?.data?.message || err.message || "Failed to submit complaint");
        } finally {
            // Force re-fetch is already handled
        }
    };

    const removeImage = () => setImage(null);

    const [selectedImage, setSelectedImage] = useState(null);

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Register a Complaint</h2>
            
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-2xl animate-fade-in">
                <div className="mb-6">
                    <label className="block text-sm font-bold text-gray-700 mb-2">Complaint Description</label>
                    <textarea 
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-red-50 focus:border-red-500 outline-none transition-all placeholder-gray-400" 
                        rows="4" 
                        required 
                        value={description} 
                        onChange={e => setDescription(e.target.value)} 
                        placeholder="Detail the issue (e.g., Leaking pipe in bathroom)"
                    />
                </div>
                <div className="mb-8">
                    <label className="block text-sm font-bold text-gray-700 mb-2">Supporting Evidence (Optional)</label>
                    
                    {!image ? (
                        <div className="relative border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center hover:bg-gray-50 transition-colors cursor-pointer group">
                             <input 
                                type="file" 
                                accept="image/*"
                                onChange={e => setImage(e.target.files[0])} 
                                className="absolute inset-0 opacity-0 cursor-pointer z-10" 
                             />
                             <div className="flex flex-col items-center">
                                 <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 group-hover:text-primary-600 group-hover:bg-primary-50 transition-colors mb-3">
                                     <FiImage size={24} />
                                 </div>
                                 <p className="text-sm font-bold text-gray-600">Click to upload image</p>
                                 <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB</p>
                             </div>
                        </div>
                    ) : (
                        <div className="relative rounded-2xl border border-gray-200 p-4 bg-gray-50 flex items-center justify-between animate-slide-up">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl overflow-hidden shadow-sm border border-white">
                                    <img src={URL.createObjectURL(image)} alt="Preview" className="w-full h-full object-cover" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-700 truncate max-w-[200px]">{image.name}</p>
                                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">{(image.size / 1024).toFixed(1)} KB</p>
                                </div>
                            </div>
                            <button 
                                type="button" 
                                onClick={removeImage}
                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                            >
                                <FiXCircle size={20} />
                            </button>
                        </div>
                    )}
                </div>
                <button type="submit" className="w-full bg-red-600 text-white font-bold py-4 rounded-xl hover:bg-red-700 hover:-translate-y-0.5 transition-all shadow-lg shadow-red-500/20 flex items-center justify-center gap-2">
                    <FiAlertTriangle /> Submit Complaint
                </button>
            </form>

            <h3 className="text-xl font-bold mt-8 text-gray-800">Your Past Complaints</h3>
            <div className="grid gap-4 max-w-4xl">
                {complaints.map(c => (
                    <div key={c.id} className="group bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center hover:shadow-md transition-all animate-slide-up">
                        <div className="flex gap-4 items-start">
                            <div className={`p-3 rounded-xl flex-shrink-0 ${c.status === 'RESOLVED' ? 'bg-emerald-50 text-emerald-600' : c.status === 'IN_PROGRESS' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'}`}>
                                {c.status === 'RESOLVED' ? <FiCheckCircle size={20} /> : c.status === 'IN_PROGRESS' ? <FiClock size={20} /> : <FiFileText size={20} />}
                            </div>
                            <div>
                                <p className="text-gray-900 font-bold mb-1.5 leading-relaxed">{c.description}</p>
                                <div className="flex items-center gap-3">
                                    <span className={`text-[10px] px-2.5 py-1 rounded-full font-extrabold tracking-wider uppercase
                                        ${c.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-700' : 
                                          c.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>
                                        {c.status}
                                    </span>
                                </div>
                            </div>
                        </div>
                        {c.imageBase64 && (
                            <div className="relative h-16 w-16 group/img">
                                <img 
                                    src={`data:image/png;base64,${c.imageBase64}`} 
                                    alt="Proof" 
                                    className="w-16 h-16 object-cover rounded-xl border-2 border-white shadow-sm cursor-pointer hover:scale-105 transition-all"
                                    onClick={() => setSelectedImage(`data:image/png;base64,${c.imageBase64}`)}
                                />
                                <div className="absolute -top-1 -right-1 bg-primary-600 text-white p-1 rounded-full text-[8px] font-bold shadow-sm opacity-0 group-hover/img:opacity-100 transition-opacity pointer-events-none">
                                    VIEW
                                </div>
                            </div>
                        )}
                    </div>
                ))}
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
