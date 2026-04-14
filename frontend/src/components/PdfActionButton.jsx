import React, { useState, useRef, useEffect } from 'react';
import { FiFileText, FiEye, FiDownload, FiChevronDown } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { viewPdf, downloadPdf } from '../utils/pdfUtils';

/**
 * A button that drops down with "View in Browser" + "Download PDF" options.
 *
 * Props:
 *   endpoint   - API path e.g. '/reports/rent-history.pdf'
 *   filename   - download filename e.g. 'rent_history.pdf'
 *   label      - button label (default: 'PDF')
 *   size       - 'sm' | 'md'
 *   disabled   - bool
 */
const PdfActionButton = ({ endpoint, filename, label = 'PDF', size = 'sm', disabled = false }) => {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(null); // 'view' | 'download' | null
    const ref = useRef(null);

    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handle = async (action) => {
        setOpen(false);
        setLoading(action);
        try {
            if (action === 'view') {
                await viewPdf(endpoint);
                toast.success('PDF opened in new tab');
            } else {
                await downloadPdf(endpoint, filename);
                toast.success('PDF downloaded!');
            }
        } catch (err) {
            console.error('PDF error:', err);
            // Try to show the specific backend error message if available
            let msg = 'Failed to load PDF.';
            if (err?.response?.data) {
                // axios error with blob response — need to read the blob as text
                if (err.response.data instanceof Blob) {
                    try {
                        const text = await err.response.data.text();
                        const parsed = JSON.parse(text);
                        msg = parsed?.message || msg;
                    } catch (_) { /* ignore */ }
                } else if (typeof err.response.data === 'string') {
                    msg = err.response.data || msg;
                }
            } else if (err?.message) {
                msg = err.message;
            }
            toast.error(msg);
        } finally {
            setLoading(null);
        }
    };

    const isLoading = loading !== null;

    // Button styles
    const smClass = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors bg-gray-100 hover:bg-primary-100 text-gray-600 hover:text-primary-700 disabled:opacity-40 disabled:cursor-not-allowed';
    const mdClass = 'inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all bg-primary-600 hover:bg-primary-700 text-white shadow-lg shadow-primary-500/25 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0';

    return (
        <div className="relative inline-block" ref={ref}>
            <button
                onClick={() => !disabled && !isLoading && setOpen(prev => !prev)}
                disabled={disabled || isLoading}
                className={size === 'md' ? mdClass : smClass}
                title={label}
            >
                {isLoading ? (
                    /* Spinner */
                    <svg
                        className="animate-spin"
                        width={size === 'md' ? 15 : 13}
                        height={size === 'md' ? 15 : 13}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                    >
                        <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                        <path d="M12 2 a10 10 0 0 1 10 10" />
                    </svg>
                ) : (
                    <FiFileText size={size === 'md' ? 15 : 13} />
                )}
                <span>{isLoading ? (loading === 'view' ? 'Opening…' : 'Downloading…') : label}</span>
                {size === 'md' && !isLoading && (
                    <FiChevronDown size={13} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
                )}
            </button>

            {/* Dropdown menu */}
            {open && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 z-[9999] overflow-hidden">
                    <div className="px-4 py-2.5 border-b border-gray-50 bg-gray-50">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Choose Action</p>
                    </div>

                    {/* View */}
                    <button
                        onClick={() => handle('view')}
                        className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-blue-50 transition-colors text-left group"
                    >
                        <div className="w-8 h-8 rounded-xl bg-blue-100 group-hover:bg-blue-200 flex items-center justify-center text-blue-600 flex-shrink-0 transition-colors">
                            <FiEye size={14} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-gray-800">View in Browser</p>
                            <p className="text-xs text-gray-400 mt-0.5">Opens PDF in a new tab</p>
                        </div>
                    </button>

                    {/* Download */}
                    <button
                        onClick={() => handle('download')}
                        className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-emerald-50 transition-colors text-left border-t border-gray-50 group"
                    >
                        <div className="w-8 h-8 rounded-xl bg-emerald-100 group-hover:bg-emerald-200 flex items-center justify-center text-emerald-600 flex-shrink-0 transition-colors">
                            <FiDownload size={14} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-gray-800">Download PDF</p>
                            <p className="text-xs text-gray-400 mt-0.5">Save to your device</p>
                        </div>
                    </button>
                </div>
            )}
        </div>
    );
};

export default PdfActionButton;
