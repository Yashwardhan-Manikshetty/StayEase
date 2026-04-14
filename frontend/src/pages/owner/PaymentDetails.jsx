import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const OwnerPaymentConfiguration = () => {
  const [upiId, setUpiId] = useState('');
  const [qrImage, setQrImage] = useState(null);
  const [currentQrBase64, setCurrentQrBase64] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCurrentDetails();
  }, []);

  const fetchCurrentDetails = async () => {
    try {
      const res = await api.get('/owner/payment-details');
      const data = res.data.data;
      if (data) {
        setUpiId(data.upiId || '');
        setCurrentQrBase64(data.qrImageBase64 || null);
      }
    } catch (err) {
      console.error("Failed to fetch payment details", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!upiId) return toast.error("UPI ID is required");

    const formData = new FormData();
    formData.append('upiId', upiId);
    if (qrImage) formData.append('qrImage', qrImage);

    try {
      await api.post('/owner/payment-details', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success("Payment Configuration updated successfully!");
      fetchCurrentDetails(); // Refresh to show new QR
      setQrImage(null); // Clear file input
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update configuration");
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center text-gray-500 animate-pulse">
        <p className="text-sm">Loading current configuration...</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 animate-slide-up">
      {/* Configuration Form */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 h-fit">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Edit Configuration</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">UPI ID (e.g. name@okicici) <span className="text-red-500">*</span></label>
                <input 
                    type="text" 
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-50 focus:border-primary-500 outline-none transition-all shadow-sm" 
                    value={upiId} 
                    onChange={e => setUpiId(e.target.value)} 
                    placeholder="Enter UPI ID for receiving payments"
                    required
                />
            </div>
            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Upload {currentQrBase64 ? 'New' : ''} QR Code <span className="text-gray-400 font-normal">(Optional)</span></label>
                <input 
                    type="file" 
                    accept="image/*"
                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-extrabold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 border border-gray-200 rounded-xl p-1 cursor-pointer transition-all shadow-sm" 
                    onChange={e => setQrImage(e.target.files[0])} 
                />
                <p className="text-[10px] text-gray-400 mt-2 px-1">Tip: Square QR codes work best for tenant scanning.</p>
            </div>
            <button type="submit" className="w-full bg-primary-600 text-white font-bold py-3.5 rounded-xl hover:bg-primary-700 transition shadow-lg shadow-primary-500/30 hover:-translate-y-0.5 transform duration-200 mt-2">
                Save Changes
            </button>
        </form>
      </div>

      {/* Current Preview */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-primary-500">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Current Preview</h2>
        <div className="space-y-6">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-1">Active UPI ID</span>
            <p className="text-xl font-black text-gray-900 tracking-tight">{upiId || 'Not Configured'}</p>
          </div>
          
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-3">Active QR Image</span>
            {currentQrBase64 ? (
              <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 flex items-center justify-center">
                <img 
                  src={`data:image/png;base64,${currentQrBase64}`} 
                  alt="Existing QR Code" 
                  className="w-48 h-48 object-contain rounded-lg shadow-sm bg-white p-2"
                />
              </div>
            ) : (
              <div className="bg-gray-50 rounded-2xl p-12 border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-300 mb-3">
                  <span className="text-2xl font-bold">?</span>
                </div>
                <p className="text-sm font-medium text-gray-400">No QR image<br/>configured yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default OwnerPaymentConfiguration;
