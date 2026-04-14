import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import {
    FiCheckCircle, FiXCircle, FiChevronDown, FiChevronUp, FiImage,
    FiAlertCircle
} from 'react-icons/fi';
import ImageModal from '../../components/ImageModal';

const statusStyle = {
    APPROVED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    REJECTED: 'bg-red-100 text-red-700 border-red-200',
    PENDING:  'bg-amber-100 text-amber-700 border-amber-200',
};

const StatusBadge = ({ status }) => (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${statusStyle[status] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
        {status}
    </span>
);

const Payments = () => {
    const [payments, setPayments] = useState([]);
    const [expanded, setExpanded] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);

    const fetchPayments = () => {
        api.get('/payments/owner/history').then(res => setPayments(res.data.data || [])).catch(console.error);
    };

    useEffect(() => { fetchPayments(); }, []);

    const handleStatus = async (id, status) => {
        try {
            await api.put(`/payments/owner/${id}/status?status=${status}`);
            toast.success(`Payment ${status.toLowerCase()} successfully`);
            fetchPayments();
            setExpanded(null);
        } catch (e) {
            toast.error(e.response?.data?.message || 'Error updating status');
        }
    };

    const toggleRow = (id) => setExpanded(prev => prev === id ? null : id);

    const pendingPayments = payments.filter(p => p.status === 'PENDING');

    return (
        <div className="animate-slide-up space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Review Payments</h1>
                    <p className="text-gray-500 mt-1 text-sm">
                        {payments.length} total record{payments.length !== 1 ? 's' : ''}
                        {pendingPayments.length > 0 && (
                            <span className="ml-2 inline-flex items-center gap-1 bg-amber-100 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-full">
                                {pendingPayments.length} pending
                            </span>
                        )}
                    </p>
                </div>
            </div>

            {payments.length === 0 ? (
                <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-16 text-center">
                    <FiAlertCircle size={40} className="text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-400 font-medium">No payment submissions yet.</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    {['Tenant', 'Unit & Property', 'Rent Period', 'Amount', 'Status', 'Actions', ''].map(h => (
                                        <th key={h} className="px-5 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {payments.map((p, i) => (
                                    <React.Fragment key={p.id}>
                                        {/* Main Row */}
                                        <tr
                                            className={`border-b border-gray-50 transition-colors cursor-pointer ${expanded === p.id ? 'bg-primary-50' : i % 2 === 0 ? 'bg-white hover:bg-gray-50' : 'bg-gray-50/40 hover:bg-gray-100/60'}`}
                                            onClick={() => toggleRow(p.id)}
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xs flex-shrink-0">
                                                        {(p.tenantName || 'T')[0].toUpperCase()}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="font-semibold text-gray-900 text-sm">{p.tenantName}</span>
                                                        {p.tenantUniqueId && <span className="text-[10px] bg-gray-100 text-gray-600 font-mono px-1 py-0.5 rounded border border-gray-200 mt-0.5 w-max uppercase">ID: {p.tenantUniqueId}</span>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <p className="text-sm font-medium text-gray-800">{p.unitLabel}</p>
                                                <p className="text-xs text-gray-400">{p.propertyName}</p>
                                            </td>
                                            <td className="px-5 py-4 text-sm text-gray-600 whitespace-nowrap">
                                                {p.rentDate ? format(new Date(p.rentDate), 'MMMM yyyy') : '—'}
                                            </td>
                                            <td className="px-5 py-4">
                                                <p className="font-bold text-gray-900">₹{p.amount?.toLocaleString('en-IN')}</p>
                                                <p className="text-xs text-gray-400 uppercase tracking-wide">{p.paymentType?.replace('_', ' ')}</p>
                                            </td>
                                            <td className="px-5 py-4">
                                                <StatusBadge status={p.status} />
                                            </td>
                                            <td className="px-5 py-4" onClick={e => e.stopPropagation()}>
                                                {p.status === 'PENDING' ? (
                                                    <div className="flex gap-2">
                                                        <button
                                                            id={`btn-approve-${p.id}`}
                                                            onClick={() => handleStatus(p.id, 'APPROVED')}
                                                            className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold transition"
                                                        >
                                                            <FiCheckCircle size={13}/> Approve
                                                        </button>
                                                        <button
                                                            id={`btn-reject-${p.id}`}
                                                            onClick={() => handleStatus(p.id, 'REJECTED')}
                                                            className="flex items-center gap-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-bold transition"
                                                        >
                                                            <FiXCircle size={13}/> Reject
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-300 text-xs italic">Locked</span>
                                                )}
                                            </td>
                                            {/* Expand toggle */}
                                            <td className="px-4 py-4 text-gray-400">
                                                {expanded === p.id ? <FiChevronUp size={16}/> : <FiChevronDown size={16}/>}
                                            </td>
                                        </tr>

                                        {/* Expanded Details Row */}
                                        {expanded === p.id && (
                                            <tr className="bg-primary-50 border-b border-primary-100">
                                                <td colSpan={7} className="px-6 py-6">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        {/* Transaction Details */}
                                                        <div className="space-y-4">
                                                            <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Transaction Details</h4>
                                                            <div className="bg-white rounded-xl p-4 border border-gray-100 space-y-3">
                                                                <div className="flex justify-between items-center">
                                                                    <span className="text-xs text-gray-500 font-medium">UPI/UTR No.</span>
                                                                    <span className="text-sm font-bold text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded">
                                                                        {p.transactionId || '—'}
                                                                    </span>
                                                                </div>
                                                                <div className="flex justify-between items-center">
                                                                    <span className="text-xs text-gray-500 font-medium">Amount Paid</span>
                                                                    <span className="text-sm font-bold text-emerald-700">₹{p.amount?.toLocaleString('en-IN')}</span>
                                                                </div>
                                                                <div className="flex justify-between items-center">
                                                                    <span className="text-xs text-gray-500 font-medium">Payment Type</span>
                                                                    <span className="text-xs font-bold bg-primary-100 text-primary-700 px-2 py-1 rounded-full uppercase">
                                                                        {p.paymentType?.replace('_', ' ')}
                                                                    </span>
                                                                </div>
                                                                {p.remarks && (
                                                                    <div className="flex justify-between items-start">
                                                                        <span className="text-xs text-gray-500 font-medium">Remarks</span>
                                                                        <span className="text-sm text-gray-700 text-right max-w-xs">{p.remarks}</span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Payment Screenshot */}
                                                        <div className="space-y-4">
                                                            <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Payment Screenshot</h4>
                                                            {p.screenshotBase64 ? (
                                                                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                                                                    <img
                                                                        src={`data:image/jpeg;base64,${p.screenshotBase64}`}
                                                                        alt="Payment proof"
                                                                        className="w-full max-h-64 object-contain p-2 cursor-pointer hover:opacity-80 transition"
                                                                        onClick={() => setSelectedImage(`data:image/jpeg;base64,${p.screenshotBase64}`)}
                                                                    />
                                                                    <a
                                                                        href={`data:image/jpeg;base64,${p.screenshotBase64}`}
                                                                        download={`payment_${p.id}_screenshot.jpg`}
                                                                        className="block text-center text-xs font-bold text-primary-600 hover:text-primary-800 py-2 border-t border-gray-100 transition"
                                                                    >
                                                                        ⬇ Download Screenshot
                                                                    </a>
                                                                </div>
                                                            ) : (
                                                                <div className="bg-white rounded-xl border-2 border-dashed border-gray-200 p-10 flex flex-col items-center text-gray-400">
                                                                    <FiImage size={32} className="mb-2"/>
                                                                    <p className="text-sm">No screenshot uploaded</p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            
            {/* Global Image Modal */}
            {selectedImage && (
                <ImageModal 
                src={selectedImage} 
                alt="Payment Screenshot" 
                onClose={() => setSelectedImage(null)} 
                />
            )}
        </div>
    );
};

export default Payments;
