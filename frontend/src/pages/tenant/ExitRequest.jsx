import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiLogOut, FiClock, FiCheckCircle, FiAlertTriangle, FiCalendar, FiCreditCard } from 'react-icons/fi';

const statusConfig = {
    PENDING:  { label: 'Pending Approval', color: 'bg-amber-100 text-amber-700',  icon: FiClock,        dot: 'bg-amber-400' },
    APPROVED: { label: 'Approved',         color: 'bg-emerald-100 text-emerald-700', icon: FiCheckCircle, dot: 'bg-emerald-400' },
};

const ExitRequest = () => {
    const [existing, setExisting]     = useState(null);
    const [loadingExisting, setLoadingExisting] = useState(true);
    const [leaveDate, setLeaveDate]   = useState('');
    const [upiId, setUpiId]           = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Minimum allowed date = today + 20 days
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 20);
    const minDateStr = minDate.toISOString().split('T')[0];

    const fetchExisting = () => {
        setLoadingExisting(true);
        api.get('/exit-requests/my')
            .then(res => setExisting(res.data.data))
            .catch(() => setExisting(null))
            .finally(() => setLoadingExisting(false));
    };

    useEffect(() => { fetchExisting(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!leaveDate) return toast.error('Please select a leave date.');
        if (!upiId.trim()) return toast.error('UPI ID is required.');

        setSubmitting(true);
        try {
            const params = new URLSearchParams({ leaveDate, upiId });
            await api.post(`/exit-requests/submit?${params.toString()}`);
            toast.success('Exit request submitted! The owner will review it shortly.');
            fetchExisting();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to submit exit request.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loadingExisting) {
        return (
            <div className="flex items-center justify-center py-24 text-gray-400 font-semibold">
                Loading...
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-2xl">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Leave / Exit Request</h2>
                <p className="text-gray-500 text-sm mt-1">Submit your notice to vacate. The owner must approve your request.</p>
            </div>

            {/* ── EXISTING REQUEST STATUS ── */}
            {existing ? (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
                    <div className="px-8 py-5 border-b border-gray-100 flex items-center justify-between">
                        <h3 className="font-bold text-gray-800 text-lg">Your Exit Request</h3>
                        {(() => {
                            const cfg = statusConfig[existing.status] || statusConfig.PENDING;
                            const Icon = cfg.icon;
                            return (
                                <span className={`flex items-center gap-2 text-xs font-extrabold px-3 py-1.5 rounded-full uppercase tracking-wider ${cfg.color}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                                    <Icon size={12} />
                                    {cfg.label}
                                </span>
                            );
                        })()}
                    </div>
                    <div className="px-8 py-6 grid grid-cols-2 gap-5">
                        {[
                            { label: 'Property',      value: existing.propertyName },
                            { label: 'Unit',          value: existing.unitLabel },
                            { label: 'Leave Date',    value: existing.leaveDate },
                            { label: 'Your UPI ID',   value: existing.upiId },
                            { label: 'Deposit Paid',  value: `₹${Number(existing.depositPaid || 0).toFixed(2)}` },
                            { label: 'Request Filed', value: existing.createdAt ? new Date(existing.createdAt).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric'}) : '—' },
                        ].map(({ label, value }) => (
                            <div key={label}>
                                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">{label}</p>
                                <p className="text-gray-800 font-bold">{value || '—'}</p>
                            </div>
                        ))}
                    </div>

                    {existing.status === 'APPROVED' && (
                        <div className="mx-8 mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-800 font-medium">
                            ✅ Your exit request has been <strong>approved</strong>. The owner has been notified to refund
                            &nbsp;<strong>₹{Number(existing.depositPaid || 0).toFixed(2)}</strong> to your UPI ID
                            &nbsp;<strong>{existing.upiId}</strong> on your leave date.
                        </div>
                    )}

                    {existing.status === 'PENDING' && (
                        <div className="mx-8 mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800 font-medium">
                            ⏳ Your request is awaiting approval from the owner. You will receive an email and
                            in-app notification once it is reviewed.
                        </div>
                    )}
                </div>
            ) : (

            /* ── SUBMIT FORM ── */
            <form
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 animate-fade-in space-y-6"
            >
                {/* Notice banner */}
                <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                    <FiAlertTriangle className="text-amber-500 flex-shrink-0 mt-0.5" size={18} />
                    <p className="text-sm text-amber-800 font-medium">
                        Your leave date must be at least <strong>20 days from today</strong> (earliest:{' '}
                        <strong>{minDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</strong>).
                        This gives the owner sufficient notice.
                    </p>
                </div>

                {/* Leave Date */}
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                        <FiCalendar className="inline mr-1.5 text-primary-500" />
                        Planned Leave Date
                    </label>
                    <input
                        type="date"
                        required
                        min={minDateStr}
                        value={leaveDate}
                        onChange={e => setLeaveDate(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-50 focus:border-primary-500 outline-none transition-all text-gray-800 font-semibold"
                    />
                </div>

                {/* UPI ID */}
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                        <FiCreditCard className="inline mr-1.5 text-primary-500" />
                        Your UPI ID <span className="text-gray-400 font-normal">(for security deposit refund)</span>
                    </label>
                    <input
                        type="text"
                        required
                        placeholder="e.g. yourname@upi or 9876543210@ybl"
                        value={upiId}
                        onChange={e => setUpiId(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-50 focus:border-primary-500 outline-none transition-all placeholder-gray-400"
                    />
                    <p className="text-xs text-gray-400 mt-1.5">The owner will transfer your security deposit to this UPI ID on the leave date.</p>
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-red-600 text-white font-bold py-4 rounded-xl hover:bg-red-700 hover:-translate-y-0.5 transition-all shadow-lg shadow-red-500/20 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    <FiLogOut size={18} />
                    {submitting ? 'Submitting...' : 'Submit Exit Request'}
                </button>
            </form>
            )}
        </div>
    );
};

export default ExitRequest;
