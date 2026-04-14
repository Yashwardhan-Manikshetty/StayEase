import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { format } from 'date-fns';
import {
    FiCheckCircle, FiXCircle, FiClock, FiAlertCircle, FiTrendingUp, FiShield, FiCreditCard, FiMinus, FiSearch
} from 'react-icons/fi';
import PdfActionButton from '../../components/PdfActionButton';

const statusStyle = {
    APPROVED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    REJECTED: 'bg-red-100 text-red-700 border-red-200',
    PENDING: 'bg-amber-100 text-amber-700 border-amber-200',
};

const statusIcon = { APPROVED: FiCheckCircle, REJECTED: FiXCircle, PENDING: FiClock };

const paymentTypeStyle = {
    SECURITY_DEPOSIT: { cls: 'bg-violet-100 text-violet-700 border-violet-200', icon: FiShield, label: 'Security Deposit' },
    FULL_RENT:        { cls: 'bg-blue-100 text-blue-700 border-blue-200',       icon: FiCreditCard, label: 'Full Rent' },
    PARTIAL_RENT:     { cls: 'bg-orange-100 text-orange-700 border-orange-200', icon: FiMinus, label: 'Partial Rent' },
};

const PaymentTypeBadge = ({ type }) => {
    const cfg = paymentTypeStyle[type] || { cls: 'bg-gray-100 text-gray-600 border-gray-200', icon: FiCreditCard, label: type?.replace(/_/g, ' ') || '—' };
    const Icon = cfg.icon;
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${cfg.cls}`}>
            <Icon size={11} />
            {cfg.label}
        </span>
    );
};

const StatusBadge = ({ status }) => {
    const Icon = statusIcon[status] || FiClock;
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${statusStyle[status] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
            <Icon size={11} />
            {status}
        </span>
    );
};

const OwnerRentHistory = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL'); // ALL | APPROVED | REJECTED | PENDING
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        api.get('/payments/owner/history')
            .then(res => setPayments(res.data.data || []))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const approvedPayments = payments.filter(p => p.status === 'APPROVED');
    const pendingPayments  = payments.filter(p => p.status === 'PENDING');
    const rejectedPayments = payments.filter(p => p.status === 'REJECTED');
    const totalCollected   = approvedPayments.reduce((s, p) => s + (p.amount || 0), 0);

    const filtered = (filter === 'ALL' ? payments : payments.filter(p => p.status === filter))
        .filter(p => !searchQuery || (p.tenantUniqueId && p.tenantUniqueId.toLowerCase().includes(searchQuery.toLowerCase())));

    const statCards = [
        { label: 'Total Records',   value: payments.length,                          color: 'text-gray-900',    bg: 'bg-white',        icon: FiTrendingUp,    iconColor: 'text-gray-400',    iconBg: 'bg-gray-100'    },
        { label: 'Total Collected', value: `₹${totalCollected.toLocaleString('en-IN')}`, color: 'text-primary-700', bg: 'bg-primary-50',   icon: FiCheckCircle,   iconColor: 'text-primary-600', iconBg: 'bg-primary-100' },
        { label: 'Approved',        value: approvedPayments.length,                  color: 'text-emerald-700', bg: 'bg-emerald-50',   icon: FiCheckCircle,   iconColor: 'text-emerald-600', iconBg: 'bg-emerald-100' },
        { label: 'Pending',         value: pendingPayments.length,                   color: 'text-amber-700',   bg: 'bg-amber-50',     icon: FiClock,         iconColor: 'text-amber-600',   iconBg: 'bg-amber-100'   },
        { label: 'Rejected',        value: rejectedPayments.length,                  color: 'text-red-700',     bg: 'bg-red-50',       icon: FiXCircle,       iconColor: 'text-red-600',     iconBg: 'bg-red-100'     },
    ];

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="text-center text-gray-500">
                <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-sm">Loading rent history...</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-7 animate-slide-up">

            {/* ── Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Rent History</h1>
                    <p className="text-gray-500 mt-1 text-sm">Complete payment record across all properties & tenants</p>
                </div>
                <PdfActionButton
                    endpoint="/reports/rent-history.pdf"
                    filename="rent_history_owner.pdf"
                    label="Full History PDF"
                    size="md"
                    disabled={payments.length === 0}
                />
            </div>

            {/* ── Stat Cards ── */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {statCards.map(({ label, value, color, bg, icon: Icon, iconColor, iconBg }) => (
                    <div key={label} className={`${bg} rounded-2xl p-4 border border-gray-100 shadow-sm`}>
                        <div className={`w-8 h-8 ${iconBg} rounded-lg flex items-center justify-center mb-3`}>
                            <Icon size={16} className={iconColor} />
                        </div>
                        <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
                        <p className="text-xs text-gray-500 font-semibold mt-0.5">{label}</p>
                    </div>
                ))}
            </div>

            {/* ── Filter Tabs & Search ── */}
            {payments.length > 0 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex gap-2 flex-wrap">
                        {['ALL', 'APPROVED', 'PENDING', 'REJECTED'].map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all ${
                                    filter === f
                                        ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                                        : 'bg-white text-gray-600 border-gray-200 hover:border-primary-300 hover:text-primary-700'
                                }`}
                            >
                                {f === 'ALL' ? `All (${payments.length})` : `${f} (${payments.filter(p => p.status === f).length})`}
                            </button>
                        ))}
                    </div>
                    
                    <div className="relative">
                        <input 
                            type="text" 
                            placeholder="🔍 Search Tenant ID..." 
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="pl-10 pr-4 py-2 border border-gray-200 rounded-full text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 w-full sm:w-64 bg-gray-50 bg-opacity-50"
                        />
                        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                            <FiSearch size={14} />
                        </div>
                    </div>
                </div>
            )}

            {/* ── Table ── */}
            {filtered.length === 0 ? (
                <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-16 text-center">
                    <FiAlertCircle size={40} className="text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-400 font-semibold text-lg">No records found</p>
                    <p className="text-gray-400 text-sm mt-1">
                        {filter !== 'ALL' ? `No ${filter.toLowerCase()} payments.` : 'Payment records will appear here once tenants submit payments.'}
                    </p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    {['#', 'Tenant', 'Property / Unit', 'Rent Date', 'Payment Type', 'Amount', 'UPI/UTR No.', 'Status', 'Receipt'].map(h => (
                                        <th key={h} className="px-5 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((p, i) => (
                                    <tr
                                        key={p.id}
                                        className={`border-b border-gray-50 transition-colors ${i % 2 === 0 ? 'bg-white hover:bg-gray-50/60' : 'bg-gray-50/30 hover:bg-gray-50'}`}
                                    >
                                        <td className="px-5 py-4 text-xs text-gray-400 font-mono">{i + 1}</td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xs flex-shrink-0">
                                                    {(p.tenantName || 'T')[0].toUpperCase()}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-gray-900 text-sm whitespace-nowrap">{p.tenantName}</span>
                                                    {p.tenantUniqueId && <span className="text-[10px] bg-gray-100 text-gray-600 font-mono px-1 py-0.5 rounded border border-gray-200 mt-0.5 w-max uppercase">ID: {p.tenantUniqueId}</span>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="text-sm font-medium text-gray-800 whitespace-nowrap">{p.unitLabel}</p>
                                            <p className="text-xs text-gray-400">{p.propertyName}</p>
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-gray-900 text-sm whitespace-nowrap">
                                                {p.rentDate ? format(new Date(p.rentDate), 'dd MMM yyyy') : '—'}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-0.5 font-medium">
                                                {p.rentPeriod || '—'}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4">
                                            <PaymentTypeBadge type={p.paymentType} />
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="font-bold text-gray-900 whitespace-nowrap">₹{p.amount?.toLocaleString('en-IN')}</p>
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className="text-sm font-mono text-gray-700 bg-gray-100 px-2 py-1 rounded whitespace-nowrap">
                                                {p.transactionId || '—'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <StatusBadge status={p.status} />
                                        </td>
                                        <td className="px-5 py-4">
                                            <PdfActionButton
                                                endpoint={`/reports/payment/${p.id}/receipt.pdf`}
                                                filename={`receipt_${p.id}.pdf`}
                                                label="Receipt"
                                                size="sm"
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Table Footer */}
                    <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                        <p className="text-xs text-gray-500 font-medium">Showing {filtered.length} of {payments.length} records</p>
                        
                    </div>
                </div>
            )}
        </div>
    );
};

export default OwnerRentHistory;
