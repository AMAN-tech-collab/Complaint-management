import React, { useContext, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bell, User, LogOut, CheckCheck, AlertCircle, Clock, CheckCircle, X, Shield } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

// ── Static notifications data (real app mein API se aayega)
const generateNotifications = (user) => {
  const base = [
    {
      id: 1,
      type: 'new',
      icon: AlertCircle,
      color: '#4f46e5',
      title: 'New complaint submitted',
      message: 'ISS-301 - "Network Issue" has been filed.',
      time: '2 min ago',
      read: false,
    },
    {
      id: 2,
      type: 'status',
      icon: CheckCircle,
      color: '#22c55e',
      title: 'Status updated',
      message: 'Complaint ISS-289 changed to "Fixed".',
      time: '15 min ago',
      read: false,
    },
    {
      id: 3,
      type: 'pending',
      icon: Clock,
      color: '#f59e0b',
      title: 'Pending review',
      message: 'ISS-275 has been pending for 3 days.',
      time: '1 hour ago',
      read: true,
    },
  ];

  if (user?.role === 'admin') {
    base.unshift({
      id: 0,
      type: 'admin',
      icon: Shield,
      color: '#f59e0b',
      title: 'Admin access active',
      message: `You are logged in as admin. Full control enabled.`,
      time: 'Just now',
      read: false,
    });
  }

  return base;
};

const TopNavbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [search, setSearch] = useState('');

  const profileRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    setNotifications(generateNotifications(user));
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const markRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const dropdownVariants = {
    hidden: { opacity: 0, y: -8, scale: 0.97 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.18, ease: 'easeOut' } },
    exit: { opacity: 0, y: -8, scale: 0.97, transition: { duration: 0.12 } },
  };

  return (
    <header className="sticky top-0 z-30 bg-surface/60 backdrop-blur-xl border-b border-white/10 px-6 py-3.5 flex items-center justify-between">
      {/* Search */}
      <div className="flex-1 max-w-lg">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors" size={17} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search complaints, users..."
            className="w-full bg-black/30 border border-white/10 rounded-full py-2 pl-11 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 ml-6">

        {/* ── Notification Bell ── */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => { setShowNotifications(!showNotifications); setShowProfileDropdown(false); }}
            className={`relative p-2.5 rounded-xl border transition-all duration-200 ${
              showNotifications
                ? 'bg-primary/20 border-primary/40 text-white'
                : 'bg-transparent border-transparent text-gray-400 hover:text-white hover:bg-white/10 hover:border-white/10'
            }`}
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                variants={dropdownVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="absolute right-0 mt-2 w-80 bg-[#0f1117]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50"
              >
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <Bell size={16} className="text-primary" />
                    <span className="text-white font-bold text-sm">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 bg-primary/20 text-primary text-[10px] font-bold rounded-full border border-primary/30">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-primary transition-colors font-medium"
                    >
                      <CheckCheck size={13} />
                      Mark all read
                    </button>
                  )}
                </div>

                {/* Notification Items */}
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="py-10 text-center text-gray-500">
                      <Bell size={28} className="mx-auto mb-2 opacity-30" />
                      <p className="text-sm">No notifications</p>
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => markRead(notif.id)}
                        className={`flex items-start gap-3 px-4 py-3.5 border-b border-white/5 cursor-pointer transition-all hover:bg-white/5 ${
                          !notif.read ? 'bg-white/[0.03]' : ''
                        }`}
                      >
                        {/* Icon */}
                        <div className="p-2 rounded-xl shrink-0 mt-0.5" style={{ backgroundColor: `${notif.color}20` }}>
                          <notif.icon size={14} style={{ color: notif.color }} />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-semibold leading-tight ${notif.read ? 'text-gray-300' : 'text-white'}`}>
                            {notif.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{notif.message}</p>
                          <p className="text-[11px] text-gray-600 mt-1">{notif.time}</p>
                        </div>

                        {/* Unread dot */}
                        {!notif.read && (
                          <span className="w-2 h-2 bg-primary rounded-full shrink-0 mt-1.5" />
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Footer */}
                <div className="px-4 py-3 border-t border-white/10 text-center">
                  <p className="text-xs text-gray-500">
                    {notifications.filter(n => n.read).length} of {notifications.length} notifications read
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Profile Dropdown ── */}
        <div className="relative" ref={profileRef}>
          <div
            onClick={() => { setShowProfileDropdown(!showProfileDropdown); setShowNotifications(false); }}
            className={`flex items-center gap-3 cursor-pointer px-3 py-2 rounded-xl border transition-all duration-200 ${
              showProfileDropdown
                ? 'bg-white/10 border-white/20'
                : 'bg-transparent border-transparent hover:bg-white/5 hover:border-white/10'
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm text-white shadow-lg ${
              user?.role === 'admin'
                ? 'bg-gradient-to-tr from-amber-500 to-orange-400'
                : 'bg-gradient-to-tr from-primary to-secondary'
            }`}>
              {user?.name?.charAt(0).toUpperCase() || <User size={16} />}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-semibold text-white leading-tight">{user?.name || 'User'}</p>
              <p className={`text-xs font-medium capitalize ${user?.role === 'admin' ? 'text-amber-400' : 'text-gray-500'}`}>
                {user?.role === 'admin' ? '⚡ Admin' : '👤 User'}
              </p>
            </div>
          </div>

          <AnimatePresence>
            {showProfileDropdown && (
              <motion.div
                variants={dropdownVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="absolute right-0 mt-2 w-52 bg-[#0f1117]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50"
              >
                {/* Profile info */}
                <div className="px-4 py-3.5 border-b border-white/10">
                  <p className="text-white font-bold text-sm">{user?.name}</p>
                  <p className="text-gray-500 text-xs truncate">{user?.email}</p>
                  {user?.role === 'admin' && (
                    <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 bg-amber-500/20 border border-amber-500/30 text-amber-400 text-[10px] font-bold rounded-full">
                      <Shield size={10} /> Admin
                    </span>
                  )}
                </div>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all"
                >
                  <LogOut size={16} />
                  <span className="font-medium">Sign Out</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default TopNavbar;
