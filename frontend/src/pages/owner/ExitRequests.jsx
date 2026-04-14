import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiLogOut, FiClock, FiCheckCircle, FiUser, FiCalendar, FiCreditCard, FiHome } from 'react-icons/fi';

const statusConfig = {
    PENDING:  { label: 'Pending',  color: 'bg-amber-100 text-amber-700',     dot: 'bg-amber-400' },
    APPROVED: { label: 'Approved', color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-400' },
};

const ExitRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading]   = useState(true);
    const [approving, setApproving] = useState(null);

    const fetchRequests = () => {
        setLoading(true);
        api.get('/exit-requests/owner')
            .then(res => setRequests(res.data.data || []))
            .catch(() => toast.error('Failed to load exit requests.'))
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchRequests(); }, []);

    const handleApprove = async (requestId) => {
        if (!window.confirm('Are you sure you want to approve this exit request? The tenant will be notified immediately.')) return;
        setApproving(requestId);
        try {
            await api.post(`/exit-requests/owner/${requestId}/approve`);
            toast.success('Exit request approved! Tenant has been notified via email.');
            fetchRequests();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to approve request.');
        } finally {
            setApproving(null);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-24 text-gray-400 font-semibold">
                Loading exit requests...
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Exit Requests</h2>
                <p className="text-gray-500 text-sm mt-1">Review and approve tenant leave requests. Once approved, the tenant will be notified and you'll receive a deposit refund reminder on their leave date.</p>
            </div>

            {requests.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center animate-fade-in">
                    <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <FiLogOut size={28} className="text-gray-400" />
                    </div>
                    <p className="text-gray-800 font-bold text-lg mb-1">No Exit Requests</p>
                    <p className="text-gray-400 text-sm">No tenants have filed a leave request yet.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {requests.map(req => {
                        const cfg = statusConfig[req.status] || statusConfig.PENDING;
                        const isLeaveToday = req.leaveDate === new Date().toISOString().split('T')[0];
                        const isPast = req.leaveDate < new Date().toISOString().split('T')[0];

                        return (
                            <div
                                key={req.id}
                                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all animate-slide-up"
                            >
                                {/* Header */}
                                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                                            <FiUser size={18} className="text-red-500" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">{req.tenantName}</p>
                                            <p className="text-xs text-gray-400">{req.tenantEmail}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        {isLeaveToday && req.status === 'APPROVED' && (
                                            <span className="text-xs font-extrabold px-3 py-1.5 rounded-full bg-red-100 text-red-700 uppercase tracking-wider animate-pulse">
                                                🔔 Leave Day Today
                                            </span>
                                        )}
                                        <span className={`flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 rounded-full uppercase tracking-wider ${cfg.color}`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                                            {cfg.label}
                                        </span>
                                    </div>
                                </div>

                                {/* Details */}
                                <div className="px-6 py-5 grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div>
                                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1 flex items-center gap-1"><FiHome size={10} /> Property</p>
                                        <p className="text-gray-800 font-bold text-sm">{req.propertyName}</p>
                                        <p className="text-gray-500 text-xs">{req.unitLabel}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1 flex items-center gap-1"><FiCalendar size={10} /> Leave Date</p>
                                        <p className={`font-bold text-sm ${isLeaveToday ? 'text-red-600' : isPast ? 'text-gray-400' : 'text-gray-800'}`}>
                                            {req.leaveDate}
                                            {isLeaveToday && ' (Today)'}
                                            {isPast && !isLeaveToday && ' (Past)'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1 flex items-center gap-1"><FiCreditCard size={10} /> UPI ID</p>
                                        <p className="text-gray-800 font-bold text-sm font-mono">{req.upiId}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Deposit to Refund</p>
                                        <p className="text-gray-800 font-bold text-sm">₹{Number(req.depositPaid || 0).toFixed(2)}</p>
                                    </div>
                                </div>

                                {/* Refund reminder box for approved + leave day */}
                                {req.status === 'APPROVED' && (isLeaveToday || isPast) && (
                                    <div className="mx-6 mb-4 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800 font-medium">
                                        💰 Please transfer <strong>₹{Number(req.depositPaid || 0).toFixed(2)}</strong> to UPI ID&nbsp;
                                        <strong className="font-mono">{req.upiId}</strong> and then remove the tenant from the portal.
                                    </div>
                                )}

                                {/* Action */}
                                {req.status === 'PENDING' && (
                                    <div className="px-6 pb-5">
                                        <button
                                            onClick={() => handleApprove(req.id)}
                                            disabled={approving === req.id}
                                            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white text-sm font-bold rounded-xl hover:bg-emerald-700 hover:-translate-y-0.5 transition-all shadow-md shadow-emerald-500/20 disabled:opacity-60 disabled:cursor-not-allowed"
                                        >
                                            <FiCheckCircle size={16} />
                                            {approving === req.id ? 'Approving...' : 'Approve Exit Request'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ExitRequests;
