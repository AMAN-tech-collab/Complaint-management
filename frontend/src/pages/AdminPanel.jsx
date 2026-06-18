import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Users, FileText, CheckCircle, Clock, Trash2,
  RefreshCw, ChevronDown, AlertTriangle, UserCheck, UserX,
  Activity, Search, Filter, X, Crown, User
} from 'lucide-react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';

// ── Sub-Components ─────────────────────────────────────────────

const StatCard = ({ icon: Icon, label, value, color, loading }) => (
  <div className="glass-panel p-5 flex items-center gap-4">
    <div className="p-3 rounded-xl" style={{ backgroundColor: `${color}20` }}>
      <Icon size={22} style={{ color }} />
    </div>
    <div>
      <p className="text-gray-400 text-xs font-medium">{label}</p>
      {loading
        ? <div className="h-7 w-14 bg-white/10 animate-pulse rounded mt-1" />
        : <p className="text-2xl font-bold text-white">{value}</p>
      }
    </div>
  </div>
);

const StatusBadge = ({ status }) => {
  const map = {
    Fixed: 'bg-green-500/20 text-green-400 border-green-500/30',
    Stabilizing: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    Floating: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${map[status] || 'bg-gray-500/20 text-gray-400 border-gray-500/30'}`}>
      {status}
    </span>
  );
};

const PriorityBadge = ({ priority }) => {
  const map = {
    High: 'text-red-400',
    Medium: 'text-amber-400',
    Low: 'text-green-400',
  };
  return <span className={`text-xs font-bold ${map[priority] || 'text-gray-400'}`}>{priority}</span>;
};

const RoleBadge = ({ role }) => (
  <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
    role === 'admin'
      ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
      : 'bg-gray-500/10 text-gray-400 border-gray-700'
  }`}>
    {role === 'admin' ? <Crown size={11} /> : <User size={11} />}
    {role}
  </span>
);

// ── Main Component ─────────────────────────────────────────────

const AdminPanel = () => {
  const { user: currentUser } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('complaints');
  const [complaints, setComplaints] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null); // { type, id, name }

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [complaintsRes, usersRes, statsRes] = await Promise.all([
        api.get('/admin/complaints'),
        api.get('/admin/users'),
        api.get('/admin/stats'),
      ]);
      setComplaints(complaintsRes.data);
      setUsers(usersRes.data);
      setStats(statsRes.data);
    } catch (error) {
      toast.error('Failed to load admin data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  // ── Complaint Actions ────────────────────────────────────────

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      const res = await api.put(`/admin/complaint/${id}`, { status: newStatus });
      setComplaints(prev => prev.map(c => c.id === id ? { ...c, ...res.data } : c));
      toast.success(`Status updated to "${newStatus}"`);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteComplaint = async (id) => {
    setDeletingId(id);
    try {
      await api.delete(`/admin/complaint/${id}`);
      setComplaints(prev => prev.filter(c => c.id !== id));
      setStats(prev => prev ? { ...prev, totalComplaints: prev.totalComplaints - 1 } : prev);
      toast.success('Complaint deleted');
    } catch {
      toast.error('Failed to delete complaint');
    } finally {
      setDeletingId(null);
      setConfirmDelete(null);
    }
  };

  // ── User Actions ─────────────────────────────────────────────

  const handleRoleChange = async (id, newRole) => {
    setUpdatingId(id);
    try {
      const res = await api.put(`/admin/users/${id}/role`, { role: newRole });
      setUsers(prev => prev.map(u => u.id === id ? { ...u, ...res.data } : u));
      toast.success(`Role updated to "${newRole}"`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteUser = async (id) => {
    setDeletingId(id);
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
      setStats(prev => prev ? { ...prev, totalUsers: prev.totalUsers - 1 } : prev);
      toast.success('User deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeletingId(null);
      setConfirmDelete(null);
    }
  };

  // ── Filtered Data ────────────────────────────────────────────

  const filteredComplaints = complaints.filter(c => {
    const matchSearch =
      c.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.user_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ── Render ───────────────────────────────────────────────────

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.06 } }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 280, damping: 22 } }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">

      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center gap-4 mb-2">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-amber-500/20 rounded-2xl border border-amber-500/30">
            <Shield size={28} className="text-amber-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
            <p className="text-gray-400 text-sm mt-0.5">
              Manage complaints and users • Logged in as <span className="text-amber-400 font-semibold">{currentUser?.name}</span>
            </p>
          </div>
        </div>
        <button
          onClick={fetchAll}
          className="sm:ml-auto flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition-all text-sm font-medium"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </motion.div>

      {/* Stats Row */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard icon={FileText} label="Total Complaints" value={stats?.totalComplaints ?? '—'} color="#4f46e5" loading={loading} />
        <StatCard icon={Users} label="Total Users" value={stats?.totalUsers ?? '—'} color="#06b6d4" loading={loading} />
        <StatCard icon={Clock} label="Pending" value={stats?.pendingComplaints ?? '—'} color="#f59e0b" loading={loading} />
        <StatCard icon={CheckCircle} label="Resolved" value={stats?.resolvedComplaints ?? '—'} color="#22c55e" loading={loading} />
        <StatCard icon={Crown} label="Admins" value={stats?.adminUsers ?? '—'} color="#a855f7" loading={loading} />
        <StatCard icon={Activity} label="New Users (7d)" value={stats?.recentUsers ?? '—'} color="#ec4899" loading={loading} />
      </motion.div>

      {/* Tabs */}
      <motion.div variants={itemVariants} className="flex gap-2 bg-white/5 p-1.5 rounded-2xl border border-white/10 w-fit">
        {['complaints', 'users'].map(tab => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setSearchTerm(''); setStatusFilter('All'); }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 capitalize ${
              activeTab === tab
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-[0_0_15px_rgba(251,191,36,0.1)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab === 'complaints' ? <FileText size={16} /> : <Users size={16} />}
            {tab}
          </button>
        ))}
      </motion.div>

      {/* Search + Filter Bar */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder={activeTab === 'complaints' ? 'Search by ID, title or user...' : 'Search by name or email...'}
            className="w-full bg-black/30 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/40 transition-all"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
              <X size={14} />
            </button>
          )}
        </div>
        {activeTab === 'complaints' && (
          <div className="flex gap-2 flex-wrap">
            {['All', 'Floating', 'Stabilizing', 'Fixed'].map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  statusFilter === s
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                    : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </motion.div>

      {/* ── Complaints Table ── */}
      {activeTab === 'complaints' && (
        <motion.div variants={itemVariants} className="glass-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-gray-400 text-xs uppercase tracking-wider">
                  <th className="text-left px-5 py-4 font-semibold">ID</th>
                  <th className="text-left px-5 py-4 font-semibold">Title</th>
                  <th className="text-left px-5 py-4 font-semibold">User</th>
                  <th className="text-left px-5 py-4 font-semibold">Category</th>
                  <th className="text-left px-5 py-4 font-semibold">Priority</th>
                  <th className="text-left px-5 py-4 font-semibold">Status</th>
                  <th className="text-left px-5 py-4 font-semibold">Date</th>
                  <th className="text-right px-5 py-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-white/5">
                      {Array.from({ length: 8 }).map((_, j) => (
                        <td key={j} className="px-5 py-4">
                          <div className="h-4 bg-white/10 animate-pulse rounded" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : filteredComplaints.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-12 text-center text-gray-500">
                      <FileText size={36} className="mx-auto mb-3 opacity-30" />
                      No complaints found
                    </td>
                  </tr>
                ) : (
                  filteredComplaints.map((c, i) => (
                    <motion.tr
                      key={c.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-white/5 hover:bg-white/5 transition-colors group"
                    >
                      <td className="px-5 py-4">
                        <span className="font-mono text-xs text-primary font-bold">{c.id}</span>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-white font-medium max-w-[180px] truncate" title={c.title}>{c.title}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white font-bold text-xs shrink-0">
                            {c.user_name?.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-gray-300 text-xs truncate max-w-[90px]">{c.user_name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-gray-400 text-xs">{c.category}</td>
                      <td className="px-5 py-4"><PriorityBadge priority={c.priority} /></td>
                      <td className="px-5 py-4">
                        <div className="relative">
                          <select
                            value={c.status}
                            disabled={updatingId === c.id}
                            onChange={e => handleStatusChange(c.id, e.target.value)}
                            className="appearance-none bg-transparent border border-white/10 rounded-lg px-3 py-1.5 text-xs font-semibold text-white focus:outline-none focus:ring-1 focus:ring-amber-500/40 cursor-pointer hover:border-amber-500/40 transition-all pr-7 disabled:opacity-50"
                          >
                            <option value="Floating" className="bg-neutral-900">Floating</option>
                            <option value="Stabilizing" className="bg-neutral-900">Stabilizing</option>
                            <option value="Fixed" className="bg-neutral-900">Fixed</option>
                          </select>
                          <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                          {updatingId === c.id && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-lg">
                              <RefreshCw size={12} className="animate-spin text-amber-400" />
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-gray-500 text-xs">{new Date(c.created_at).toLocaleDateString('en-IN')}</td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => setConfirmDelete({ type: 'complaint', id: c.id, name: c.title })}
                          disabled={deletingId === c.id}
                          className="p-2 rounded-lg text-red-400 hover:bg-red-500/15 border border-transparent hover:border-red-500/30 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50"
                          title="Delete complaint"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-3 border-t border-white/10 flex items-center justify-between text-xs text-gray-500">
            <span>{filteredComplaints.length} complaint{filteredComplaints.length !== 1 ? 's' : ''} shown</span>
            {statusFilter !== 'All' && (
              <button onClick={() => setStatusFilter('All')} className="text-amber-400 hover:text-amber-300 flex items-center gap-1">
                <X size={11} /> Clear filter
              </button>
            )}
          </div>
        </motion.div>
      )}

      {/* ── Users Table ── */}
      {activeTab === 'users' && (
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
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-gray-500">
                      <Users size={36} className="mx-auto mb-3 opacity-30" />
                      No users found
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u, i) => (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-white/5 hover:bg-white/5 transition-colors group"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 ${
                            u.role === 'admin'
                              ? 'bg-gradient-to-tr from-amber-500 to-orange-500'
                              : 'bg-gradient-to-tr from-primary to-secondary'
                          }`}>
                            {u.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-white font-medium text-sm">{u.name}</p>
                            {u.id === currentUser?.id && (
                              <span className="text-[10px] text-amber-400 font-semibold">You</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-gray-400 text-xs">{u.email}</td>
                      <td className="px-5 py-4">
                        {u.id === currentUser?.id ? (
                          <RoleBadge role={u.role} />
                        ) : (
                          <div className="relative w-32">
                            <select
                              value={u.role}
                              disabled={updatingId === u.id}
                              onChange={e => handleRoleChange(u.id, e.target.value)}
                              className="w-full appearance-none bg-transparent border border-white/10 rounded-lg px-3 py-1.5 text-xs font-semibold text-white focus:outline-none focus:ring-1 focus:ring-amber-500/40 cursor-pointer hover:border-amber-500/40 transition-all pr-6 disabled:opacity-50"
                            >
                              <option value="user" className="bg-neutral-900">user</option>
                              <option value="admin" className="bg-neutral-900">admin</option>
                            </select>
                            <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                            {updatingId === u.id && (
                              <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-lg">
                                <RefreshCw size={12} className="animate-spin text-amber-400" />
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-white font-semibold">{u.complaint_count}</span>
                        <span className="text-gray-500 text-xs"> complaints</span>
                      </td>
                      <td className="px-5 py-4 text-gray-500 text-xs">{new Date(u.created_at).toLocaleDateString('en-IN')}</td>
                      <td className="px-5 py-4 text-right">
                        {u.id !== currentUser?.id && (
                          <button
                            onClick={() => setConfirmDelete({ type: 'user', id: u.id, name: u.name })}
                            disabled={deletingId === u.id}
                            className="p-2 rounded-lg text-red-400 hover:bg-red-500/15 border border-transparent hover:border-red-500/30 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50"
                            title="Delete user"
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
            {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''} shown
          </div>
        </motion.div>
      )}

      {/* ── Confirm Delete Modal ── */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setConfirmDelete(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="glass-panel border border-red-500/30 max-w-md w-full p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 bg-red-500/20 rounded-xl">
                  <AlertTriangle size={22} className="text-red-400" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg">Confirm Delete</h3>
                  <p className="text-gray-400 text-sm">This action cannot be undone</p>
                </div>
              </div>
              <p className="text-gray-300 text-sm mb-6 bg-white/5 rounded-xl p-3 border border-white/10">
                Are you sure you want to delete <span className="text-white font-semibold">"{confirmDelete.name}"</span>?
                {confirmDelete.type === 'user' && (
                  <span className="block mt-1 text-red-400 text-xs">⚠️ All their complaints will also be deleted.</span>
                )}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmDelete(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition-all text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={() =>
                    confirmDelete.type === 'complaint'
                      ? handleDeleteComplaint(confirmDelete.id)
                      : handleDeleteUser(confirmDelete.id)
                  }
                  disabled={deletingId === confirmDelete.id}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 hover:bg-red-500/30 hover:text-red-300 transition-all text-sm font-bold disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {deletingId === confirmDelete.id
                    ? <><RefreshCw size={14} className="animate-spin" /> Deleting...</>
                    : <><Trash2 size={14} /> Delete</>
                  }
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AdminPanel;
