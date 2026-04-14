import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiFileText, FiUploadCloud, FiEye, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

const RentAgreement = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [dragOver, setDragOver] = useState(false);

    useEffect(() => {
        api.get('/tenant/profile')
            .then(res => setProfile(res.data.data))
            .catch(() => toast.error('Failed to load profile'))
            .finally(() => setLoading(false));
    }, []);

    const hasAgreement = !!(profile?.rentAgreementBase64);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.type !== 'application/pdf') {
            toast.error('Only PDF files are allowed.');
            return;
        }
        setSelectedFile(file || null);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file && file.type !== 'application/pdf') {
            toast.error('Only PDF files are allowed.');
            return;
        }
        setSelectedFile(file || null);
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            toast.error('Please select a PDF file first.');
            return;
        }
        setUploading(true);
        const formData = new FormData();
        formData.append('pdf', selectedFile);
        try {
            const res = await api.post('/tenant/rent-agreement', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setProfile(res.data.data);
            setSelectedFile(null);
            toast.success('Rent agreement uploaded successfully!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    const handleView = async () => {
        try {
            const res = await api.get('/tenant/rent-agreement', { responseType: 'blob' });
            const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
            window.open(url, '_blank');
        } catch (err) {
            toast.error('Failed to open rent agreement. Please try again.');
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
    );

    return (
        <div className="max-w-2xl animate-slide-up space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Rent Agreement</h1>
                <p className="text-gray-500 mt-1">Upload and manage your signed rent agreement PDF.</p>
            </div>

            {/* Status Card */}
            <div className={`rounded-2xl border-2 p-6 flex items-center gap-4 transition-all ${hasAgreement
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-amber-50 border-amber-200'
                }`}>
                {hasAgreement ? (
                    <FiCheckCircle size={28} className="text-emerald-600 flex-shrink-0" />
                ) : (
                    <FiAlertCircle size={28} className="text-amber-500 flex-shrink-0" />
                )}
                <div className="flex-1">
                    <p className={`font-bold text-lg ${hasAgreement ? 'text-emerald-800' : 'text-amber-800'}`}>
                        {hasAgreement ? 'Agreement Uploaded' : 'No Agreement Uploaded'}
                    </p>
                    <p className={`text-sm font-medium mt-0.5 ${hasAgreement ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {hasAgreement
                            ? 'Your rent agreement is on file and visible to your owner.'
                            : 'Please upload your signed rent agreement PDF below.'}
                    </p>
                </div>
                {hasAgreement && (
                    <button
                        onClick={handleView}
                        className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition-all shadow-md whitespace-nowrap"
                    >
                        <FiEye size={16} /> View PDF
                    </button>
                )}
            </div>

            {/* Upload Card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-50">
                    <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
                        <FiUploadCloud className="text-primary-600" />
                        {hasAgreement ? 'Replace Agreement' : 'Upload Agreement'}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Only <strong>.pdf</strong> files are accepted. Max recommended size: 10 MB.
                    </p>
                </div>

                <div className="p-6 space-y-4">
                    {/* Drop Zone */}
                    <label
                        className={`flex flex-col items-center justify-center w-full rounded-2xl border-2 border-dashed p-10 cursor-pointer transition-all ${dragOver
                                ? 'border-primary-400 bg-primary-50'
                                : selectedFile
                                    ? 'border-emerald-400 bg-emerald-50'
                                    : 'border-gray-200 bg-gray-50 hover:border-primary-300 hover:bg-primary-50/50'
                            }`}
                        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={handleDrop}
                    >
                        <input
                            type="file"
                            accept="application/pdf"
                            onChange={handleFileChange}
                            className="hidden"
                            id="pdf-upload-input"
                        />
                        <div className="flex flex-col items-center gap-3 pointer-events-none">
                            {selectedFile ? (
                                <>
                                    <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center">
                                        <FiFileText size={28} className="text-emerald-600" />
                                    </div>
                                    <div className="text-center">
                                        <p className="font-bold text-emerald-700 text-sm">{selectedFile.name}</p>
                                        <p className="text-xs text-emerald-500 mt-0.5">
                                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB — Ready to upload
                                        </p>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center">
                                        <FiUploadCloud size={28} className="text-gray-400" />
                                    </div>
                                    <div className="text-center">
                                        <p className="font-semibold text-gray-600 text-sm">
                                            Drag & drop your PDF here
                                        </p>
                                        <p className="text-xs text-gray-400 mt-1">or click to browse</p>
                                    </div>
                                </>
                            )}
                        </div>
                    </label>

                    {/* Upload Button */}
                    <button
                        onClick={handleUpload}
                        disabled={!selectedFile || uploading}
                        className="w-full py-3.5 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                    >
                        {uploading ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Uploading...
                            </>
                        ) : (
                            <>
                                <FiUploadCloud size={16} />
                                {hasAgreement ? 'Replace Rent Agreement' : 'Upload Rent Agreement'}
                            </>
                        )}
                    </button>
                </div>
            </div>


        </div>
    );
};

export default RentAgreement;
