import React, { useEffect } from 'react';
import { FiX, FiZoomIn, FiDownload } from 'react-icons/fi';

const ImageModal = ({ src, alt, onClose }) => {
    // Close on esc key
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    // Close on background click
    const handleBackdropClick = (e) => {
        if (e.target.id === 'image-modal-backdrop') onClose();
    };

    if (!src) return null;

    return (
        <div 
            id="image-modal-backdrop"
            onClick={handleBackdropClick}
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-8 bg-gray-900/80 backdrop-blur-sm animate-fade-in"
        >
            <div className="relative max-w-4xl w-full max-h-[90vh] flex flex-col bg-white rounded-3xl shadow-2xl overflow-hidden animate-slide-up">
                
                {/* Header Actions */}
                <div className="absolute top-0 inset-x-0 p-4 flex justify-between items-start bg-gradient-to-b from-black/50 to-transparent z-10">
                    <div className="flex bg-black/30 backdrop-blur-md rounded-xl p-1.5 self-start">
                        <button 
                            onClick={onClose}
                            className="bg-white/10 hover:bg-white/20 text-white rounded-lg p-2 transition-colors cursor-pointer"
                            title="Close (Esc)"
                        >
                            <FiX size={20} />
                        </button>
                    </div>
                    
                    <a 
                        href={src} 
                        download={`image_${new Date().getTime()}.jpg`}
                        className="bg-white/90 hover:bg-white text-gray-900 px-4 py-2 rounded-xl flex items-center gap-2 font-bold text-sm shadow-lg transition-all hover:scale-105"
                    >
                        <FiDownload size={14} /> Download
                    </a>
                </div>

                {/* Main Image Content */}
                <div className="flex-1 overflow-auto flex items-center justify-center p-4 bg-gray-100 min-h-[50vh]">
                    <img 
                        src={src} 
                        alt={alt || 'Enlarged Image'} 
                        className="max-w-full max-h-full object-contain rounded-lg shadow-xl ring-1 ring-gray-900/5 group-hover:scale-105 transition-transform" 
                    />
                </div>
            </div>
        </div>
    );
};

export default ImageModal;
