import React, { useState, useEffect, useRef } from 'react';
import { FiBell, FiCheck, FiCheckCircle, FiClock, FiDollarSign, FiInfo } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import api from '../services/api';

const NotificationBell = () => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const dropdownRef = useRef(null);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const res = await api.get('/notifications');
            if (res.data.success) {
                setNotifications(res.data.data);
                setUnreadCount(res.data.unreadCount);
            }
        } catch (err) {
            console.error('Failed to load notifications', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 3600000); // Check every 60 minutes
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const markAsRead = async (id, e) => {
        e.stopPropagation();
        try {
            await api.put(`/notifications/${id}/read`);
            // Removing it instantly allows it to "vanish" from UI
            setNotifications(prev => prev.filter(n => n.id !== id));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (err) {
            console.error('Failed to mark read', err);
        }
    };

    const markAllRead = async () => {
        if (unreadCount === 0) return;
        try {
            await api.put('/notifications/read-all');
            setNotifications([]);
            setUnreadCount(0);
        } catch (err) {
            console.error('Failed to mark all read', err);
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'RENT_REMINDER':
            case 'PAYMENT_RECEIVED': return <FiDollarSign className="text-emerald-500" size={16} />;
            case 'COMPLAINT_CREATED':
            case 'COMPLAINT_UPDATED': return <FiClock className="text-amber-500" size={16} />;
            default: return <FiInfo className="text-blue-500" size={16} />;
        }
    };

    // Only keep unread notifications explicitly to vanish them
    const unreadNotificationsList = notifications.filter(n => !n.isRead);

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500 focus:outline-none"
            >
                <FiBell size={22} className={unreadCount > 0 ? 'text-gray-800' : ''} />
                {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500 border-2 border-white"></span>
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 transform origin-top-right transition-all">
                    <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                        <div>
                            <h3 className="font-bold text-gray-900">Notifications</h3>
                            <p className="text-xs text-gray-500 font-medium">You have {unreadCount} unread messages</p>
                        </div>
                        {unreadCount > 0 && (
                            <button
                                onClick={markAllRead}
                                className="text-xs font-bold text-primary-600 hover:text-primary-800 flex items-center gap-1 bg-primary-50 px-2 py-1 rounded-md transition-colors"
                            >
                                <FiCheckCircle size={12} /> Mark all read
                            </button>
                        )}
                    </div>

                    <div className="max-h-96 overflow-y-auto">
                        {loading && notifications.length === 0 ? (
                            <div className="p-8 text-center text-sm text-gray-400">Loading...</div>
                        ) : unreadNotificationsList.length === 0 ? (
                            <div className="p-8 text-center text-sm text-gray-400">
                                <FiBell className="mx-auto mb-2 text-gray-300" size={24} />
                                You're all caught up!
                            </div>
                        ) : (
                            <ul className="divide-y divide-gray-50">
                                {unreadNotificationsList.map((n) => (
                                    <li
                                        key={n.id}
                                        className="p-4 transition-colors bg-blue-50/30 cursor-pointer hover:bg-blue-50/60"
                                        onClick={(e) => markAsRead(n.id, e)}
                                    >
                                        <div className="flex gap-3">
                                            <div className="mt-1 flex-shrink-0 w-8 h-8 rounded-full bg-white border border-gray-100 shadow-sm flex items-center justify-center">
                                                {getIcon(n.type)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm text-gray-900 font-bold">
                                                    {n.title}
                                                </p>
                                                <p className="text-sm mt-0.5 text-gray-700">
                                                    {n.message}
                                                </p>
                                                <p className="text-xs text-gray-400 font-medium mt-1.5 flex items-center gap-1">
                                                    <FiClock size={10} />
                                                    {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                                                </p>
                                            </div>
                                            <button
                                                onClick={(e) => markAsRead(n.id, e)}
                                                className="flex-shrink-0 self-center w-6 h-6 rounded-full hover:bg-gray-200 flex items-center justify-center text-gray-400 hint--top transition-colors"
                                            >
                                                <FiCheck size={14} className="text-primary-500" />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
