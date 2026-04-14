import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { format } from 'date-fns';
import { FiDownload, FiFileText, FiCheckCircle, FiXCircle, FiClock, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const statusConfig = {
    APPROVED: { icon: FiCheckCircle, cls: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
    REJECTED: { icon: FiXCircle,    cls: 'bg-red-100 text-red-700 border-red-200',             dot: 'bg-red-500' },
    PENDING:  { icon: FiClock,      cls: 'bg-amber-100 text-amber-700 border-amber-200',       dot: 'bg-amber-500' },
};

const StatusBadge = ({ status }) => {
    const cfg = statusConfig[status] || statusConfig.PENDING;
    const Icon = cfg.icon;
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${cfg.cls}`}>
            <Icon size={11} />
            {status}
        </span>
    );
};

const History = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        api.get('/payments/tenant/history')
           .then(res => setPayments(res.data.data || []))
           .catch(console.error)
           .finally(() => setLoading(false));
    }, []);

    const downloadFullPdf = async () => {
        setDownloading(true);
        try {
            const res = await api.get('/reports/rent-history.pdf', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
            const a = document.createElement('a');
            a.href = url;
            a.download = 'rent_history.pdf';
            a.click();
            window.URL.revokeObjectURL(url);
            toast.success('Rent history PDF downloaded!');
        } catch (e) {
            toast.error('Failed to download PDF');
        } finally {
            setDownloading(false);
        }
    };

    const downloadReceipt = async (paymentId) => {
        try {
            const res = await api.get(`/reports/payment/${paymentId}/receipt.pdf`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
            const a = document.createElement('a');
            a.href = url;
            a.download = `receipt_${paymentId}.pdf`;
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (e) {
            toast.error('Failed to download receipt');
        }
    };

    // Stats
    const approved = payments.filter(p => p.status === 'APPROVED');
    const totalPaid = approved.reduce((s, p) => s + (p.amount || 0), 0);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="text-center text-gray-500">
                <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-sm">Loading payment history...</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-6 animate-slide-up">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Rent History</h1>
                    <p className="text-gray-500 mt-1 text-sm">{payments.length} payment record{payments.length !== 1 ? 's' : ''} found</p>
                </div>
                <button
                    id="btn-download-rent-history-pdf"
                    onClick={downloadFullPdf}
                    disabled={downloading || payments.length === 0}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-primary-500/30 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 text-sm"
                >
                    <FiDownload size={15} />
                    {downloading ? 'Generating PDF...' : 'Download Full History PDF'}
                </button>
            </div>

            {/* Summary Cards */}
            {payments.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                        { label: 'Total Payments', value: payments.length, color: 'text-gray-900', bg: 'bg-white' },
                        { label: 'Approved', value: approved.length, color: 'text-emerald-700', bg: 'bg-emerald-50' },
                        { label: 'Total Paid', value: `₹${totalPaid.toLocaleString('en-IN')}`, color: 'text-primary-700', bg: 'bg-primary-50' },
                    ].map(({ label, value, color, bg }) => (
                        <div key={label} className={`${bg} rounded-2xl p-5 border border-gray-100 shadow-sm`}>
                            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">{label}</p>
                            <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Table */}
            {payments.length === 0 ? (
                <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-16 text-center">
                    <FiAlertCircle size={40} className="text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-400 font-semibold text-lg">No payment records yet</p>
                    <p className="text-gray-400 text-sm mt-1">Your submitted payments will appear here.</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    {['Rent Date', 'Amount', 'UPI/UTR No.', 'Status', 'Receipt'].map(h => (
                                        <th key={h} className="px-5 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {payments.map((p, i) => (
                                    <tr
                                        key={p.id}
                                        className={`border-b border-gray-50 transition-colors ${i % 2 === 0 ? 'bg-white hover:bg-gray-50' : 'bg-gray-50/40 hover:bg-gray-100/60'}`}
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-gray-900 text-sm">
                                                {p.rentDate ? format(new Date(p.rentDate), 'MMMM yyyy') : '—'}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-0.5">
                                                {p.rentDate ? format(new Date(p.rentDate), 'dd MMM yyyy') : ''}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="font-bold text-gray-900">₹{p.amount?.toLocaleString('en-IN')}</p>
                                            <p className="text-xs text-gray-400 uppercase tracking-wide">{p.paymentType?.replace('_', ' ')}</p>
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className="text-sm font-mono text-gray-700 bg-gray-100 px-2 py-1 rounded">
                                                {p.transactionId || '—'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <StatusBadge status={p.status} />
                                        </td>
                                        <td className="px-5 py-4">
                                            <button
                                                id={`btn-download-receipt-${p.id}`}
                                                onClick={() => downloadReceipt(p.id)}
                                                title="Download Payment Receipt PDF"
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-primary-100 text-gray-600 hover:text-primary-700 text-xs font-bold transition-colors"
                                            >
                                                <FiFileText size={13} />
                                                Receipt
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default History;
