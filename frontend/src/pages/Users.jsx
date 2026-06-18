import React, { useState, useEffect, useContext } from 'react';
import { motion } from 'framer-motion';
import {
  Users, Crown, User, Trash2, RefreshCw,
  ChevronDown, Search, X, UserCheck, UserPlus, Shield
} from 'lucide-react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';

const RoleBadge = ({ role }) => (
  <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border w-fit ${
    role === 'admin'
      ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
      : 'bg-gray-500/10 text-gray-400 border-gray-700'
  }`}>
    {role === 'admin' ? <Crown size={11} /> : <User size={11} />}
    {role}
  </span>
);

const UsersPage = () => {
  const { user: currentUser } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleRoleChange = async (id, role) => {
    setUpdatingId(id);
    try {
      const res = await api.put(`/admin/users/${id}/role`, { role });
      setUsers(prev => prev.map(u => u.id === id ? { ...u, ...res.data } : u));
      toast.success(`Role changed to "${role}"`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
      toast.success('User deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeletingId(null);
      setConfirmDelete(null);
    }
  };

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const totalAdmins = users.filter(u => u.role === 'admin').length;
  const totalRegular = users.filter(u => u.role === 'user').length;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.07 } }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 280, damping: 22 } }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">

      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-cyan-500/20 rounded-2xl border border-cyan-500/30">
            <Users size={28} className="text-cyan-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">User Management</h1>
            <p className="text-gray-400 text-sm mt-0.5">Manage roles and user accounts</p>
          </div>
        </div>
        <button
          onClick={fetchUsers}
          className="sm:ml-auto flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition-all text-sm font-medium"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </motion.div>

      {/* Stats */}
      <motion.div variants={itemVariants} className="grid grid-cols-3 gap-4">
        <div className="glass-panel p-4 flex items-center gap-3">
          <div className="p-2.5 bg-cyan-500/20 rounded-xl"><Users size={18} className="text-cyan-400" /></div>
          <div>
            <p className="text-gray-400 text-xs">Total Users</p>
            <p className="text-2xl font-bold text-white">{loading ? '—' : users.length}</p>
          </div>
        </div>
        <div className="glass-panel p-4 flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/20 rounded-xl"><Crown size={18} className="text-amber-400" /></div>
          <div>
            <p className="text-gray-400 text-xs">Admins</p>
            <p className="text-2xl font-bold text-white">{loading ? '—' : totalAdmins}</p>
          </div>
        </div>
        <div className="glass-panel p-4 flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/20 rounded-xl"><UserCheck size={18} className="text-indigo-400" /></div>
          <div>
            <p className="text-gray-400 text-xs">Regular Users</p>
            <p className="text-2xl font-bold text-white">{loading ? '—' : totalRegular}</p>
          </div>
        </div>
      </motion.div>

      {/* Search */}
      <motion.div variants={itemVariants} className="relative max-w-md">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="w-full bg-black/30 border border-white/10 rounded-xl py-2.5 pl-10 pr-9 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500/40 transition-all"
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
            <X size={14} />
          </button>
        )}
      </motion.div>

      {/* Users Table */}
      <motion.div variants={itemVariants} className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 text-xs uppercase tracking-wider">
                <th className="text-left px-5 py-4 font-semibold">User</th>
                <th className="text-left px-5 py-4 font-semibold">Email</th>
                <th className="text-left px-5 py-4 font-semibold">Role</th>
                <th className="text-left px-5 py-4 font-semibold">Complaints</th>
                <th className="text-left px-5 py-4 font-semibold">Joined</th>
                <th className="text-right px-5 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-b border-white/5">
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="px-5 py-4">
                        <div className="h-4 bg-white/10 animate-pulse rounded" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <Users size={40} className="mx-auto mb-3 text-gray-600" />
                    <p className="text-gray-500">No users found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((u, i) => (
                  <motion.tr
                    key={u.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors group"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 ${
                          u.role === 'admin'
                            ? 'bg-gradient-to-tr from-amber-500 to-orange-400'
                            : 'bg-gradient-to-tr from-indigo-500 to-cyan-500'
                        }`}>
                          {u.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-white font-semibold">{u.name}</p>
                          {u.id === currentUser?.id && (
                            <span className="text-[10px] bg-cyan-500/20 text-cyan-400 px-1.5 py-0.5 rounded-full font-bold">You</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-400 text-xs">{u.email}</td>
                    <td className="px-5 py-4">
                      {u.id === currentUser?.id ? (
                        <RoleBadge role={u.role} />
                      ) : (
                        <div className="relative w-28">
                          <select
                            value={u.role}
                            disabled={updatingId === u.id}
                            onChange={e => handleRoleChange(u.id, e.target.value)}
                            className="w-full appearance-none bg-black/30 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-semibold text-white focus:outline-none focus:ring-1 focus:ring-cyan-500/40 cursor-pointer hover:border-cyan-500/40 transition-all pr-7 disabled:opacity-50"
                          >
                            <option value="user" className="bg-neutral-900">👤 user</option>
                            <option value="admin" className="bg-neutral-900">⚡ admin</option>
                          </select>
                          <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                          {updatingId === u.id && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-xl">
                              <RefreshCw size={12} className="animate-spin text-cyan-400" />
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-bold text-white">{u.complaint_count ?? 0}</span>
                      <span className="text-gray-500 text-xs ml-1">filed</span>
                    </td>
                    <td className="px-5 py-4 text-gray-500 text-xs">
                      {new Date(u.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-5 py-4 text-right">
                      {u.id !== currentUser?.id && (
                        <button
                          onClick={() => setConfirmDelete({ id: u.id, name: u.name })}
                          disabled={deletingId === u.id}
                          className="p-2 rounded-lg text-red-400 hover:bg-red-500/15 border border-transparent hover:border-red-500/30 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-white/10 text-xs text-gray-500">
          {filtered.length} of {users.length} users shown
        </div>
      </motion.div>

      {/* Admin tip */}
      <motion.div variants={itemVariants} className="glass-panel border border-amber-500/20 p-4 flex items-start gap-3">
        <div className="p-2 bg-amber-500/20 rounded-lg shrink-0 mt-0.5">
          <Shield size={16} className="text-amber-400" />
        </div>
        <div>
          <p className="text-amber-300 font-semibold text-sm">Role Management</p>
          <p className="text-gray-400 text-xs mt-1">
            Promote users to <span className="text-amber-400 font-semibold">admin</span> to grant access to the Admin Panel, Analytics, Users, and Settings pages.
            Admins can manage all complaints and users system-wide.
          </p>
        </div>
      </motion.div>

      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setConfirmDelete(null)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={e => e.stopPropagation()}
            className="glass-panel border border-red-500/30 max-w-md w-full p-6"
          >
            <h3 className="text-white font-bold text-lg mb-2">Delete User</h3>
            <p className="text-gray-300 text-sm mb-2">
              Are you sure you want to delete <span className="text-white font-bold">"{confirmDelete.name}"</span>?
            </p>
            <p className="text-red-400 text-xs mb-6 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-lg">
              ⚠️ All their complaints and activity logs will be permanently deleted.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition-all text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDelete.id)}
                disabled={deletingId === confirmDelete.id}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 hover:bg-red-500/30 text-sm font-bold disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
              >
                {deletingId === confirmDelete.id
                  ? <><RefreshCw size={14} className="animate-spin" /> Deleting...</>
                  : <><Trash2 size={14} /> Delete User</>
                }
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

export default UsersPage;
