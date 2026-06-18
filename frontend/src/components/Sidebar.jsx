import React, { useState, useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FileText, Activity, Users, Settings,
  LogOut, ChevronLeft, ChevronRight, Rocket, Shield, Crown
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin';

  const userNavItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/', end: true },
    { name: 'Complaints', icon: FileText, path: '/complaints', end: false },
  ];

  const adminNavItems = [
    { name: 'Admin Panel', icon: Shield, path: '/admin', end: false },
    { name: 'Analytics', icon: Activity, path: '/analytics', end: false },
    { name: 'Users', icon: Users, path: '/users', end: false },
    { name: 'Settings', icon: Settings, path: '/settings', end: false },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <motion.div
      initial={{ width: 260 }}
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="h-screen sticky top-0 bg-surface/80 backdrop-blur-2xl border-r border-white/10 flex flex-col z-20 overflow-hidden"
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-white/10 min-h-[72px]">
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2.5 font-extrabold text-sm neon-text-primary whitespace-nowrap"
            >
              <Rocket className="text-primaryGlow shrink-0" size={20} />
              <span>COMPLAINT MGT</span>
            </motion.div>
          )}
        </AnimatePresence>
        {collapsed && (
          <Rocket className="mx-auto text-primaryGlow" size={22} />
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`p-1.5 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors shrink-0 ${collapsed ? 'mx-auto' : 'ml-auto'}`}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Nav */}
      <div className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto overflow-x-hidden">
        {/* User Section Label */}
        {!collapsed && (
          <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest px-3 pb-2">
            Menu
          </p>
        )}

        {userNavItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-primary/20 text-primaryGlow border border-primary/30 shadow-[inset_0_0_12px_rgba(79,70,229,0.15)]'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon size={20} className={`shrink-0 ${collapsed ? 'mx-auto' : ''}`} />
                {!collapsed && <span className="font-medium text-sm whitespace-nowrap">{item.name}</span>}
              </>
            )}
          </NavLink>
        ))}

        {/* Admin Section */}
        {isAdmin && (
          <>
            <div className={`${collapsed ? 'my-3 border-t border-white/10' : 'pt-4 pb-2 px-3'}`}>
              {!collapsed && (
                <p className="text-[10px] font-bold text-amber-500/70 uppercase tracking-widest flex items-center gap-1.5">
                  <Crown size={10} />
                  Admin Panel
                </p>
              )}
            </div>

            {adminNavItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-[inset_0_0_12px_rgba(251,191,36,0.1)]'
                      : 'text-gray-500 hover:bg-white/5 hover:text-amber-200'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon size={20} className={`shrink-0 ${collapsed ? 'mx-auto' : ''}`} />
                    {!collapsed && <span className="font-medium text-sm whitespace-nowrap">{item.name}</span>}
                  </>
                )}
              </NavLink>
            ))}
          </>
        )}
      </div>

      {/* User Profile + Logout */}
      <div className="px-3 pb-4 pt-3 border-t border-white/10 space-y-2">
        {!collapsed && user && (
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/5 border border-white/5">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 ${
              isAdmin ? 'bg-gradient-to-tr from-amber-500 to-orange-500' : 'bg-gradient-to-tr from-primary to-secondary'
            }`}>
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-white truncate">{user.name}</p>
              <p className={`text-xs font-medium ${isAdmin ? 'text-amber-400' : 'text-gray-500'}`}>
                {isAdmin ? '⚡ Admin' : '👤 User'}
              </p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 w-full text-left rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
        >
          <LogOut size={20} className={`shrink-0 ${collapsed ? 'mx-auto' : ''}`} />
          {!collapsed && <span className="font-medium text-sm">Logout</span>}
        </button>
      </div>
    </motion.div>
  );
};

export default Sidebar;
