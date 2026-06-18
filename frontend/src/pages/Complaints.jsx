import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Filter, Eye, X, UploadCloud, RefreshCw } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import NeonButton from '../components/NeonButton';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const CreateComplaintModal = ({ isOpen, onClose, onComplaintCreated }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await api.post('/complaints', {
        title,
        category,
        priority,
        description
      });
      toast.success('Complaint reported successfully!');
      onComplaintCreated(res.data);
      onClose();
      // Reset form
      setTitle('');
      setCategory('');
      setPriority('');
      setDescription('');
    } catch (error) {
      toast.error('Failed to report issue');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      >
        <motion.div 
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="w-full max-w-2xl"
        >
          <GlassCard className="relative p-8 border border-primary/30 shadow-[0_0_50px_rgba(79,70,229,0.2)]">
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
            
            <h2 className="text-2xl font-bold text-white mb-6">Report Complaint Issue</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="relative">
                  <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} className="input-field peer pt-6 pb-2" placeholder=" " required />
                  <label htmlFor="title" className="absolute text-sm text-gray-400 duration-300 transform -translate-y-3 scale-75 top-4 z-10 origin-[0] left-4 peer-focus:text-primary peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">Issue Title</label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} className="input-field appearance-none" required>
                      <option value="" disabled>Select Category</option>
                      <option value="Hardware">Hardware</option>
                      <option value="Software">Software</option>
                      <option value="Network">Network</option>
                      <option value="Billing">Billing</option>
                    </select>
                  </div>
                  <div className="relative">
                    <select id="priority" value={priority} onChange={(e) => setPriority(e.target.value)} className="input-field appearance-none" required>
                      <option value="" disabled>Select Priority</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                </div>

                <div className="relative">
                  <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows="4" className="input-field peer pt-6 pb-2 resize-none" placeholder=" " required></textarea>
                  <label htmlFor="description" className="absolute text-sm text-gray-400 duration-300 transform -translate-y-3 scale-75 top-4 z-10 origin-[0] left-4 peer-focus:text-primary peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">Detailed Description</label>
                </div>

                <div className="border-2 border-dashed border-white/20 hover:border-primary/50 rounded-xl p-8 text-center transition-colors cursor-pointer group">
                  <UploadCloud className="mx-auto text-gray-400 group-hover:text-primaryGlow mb-3" size={32} />
                  <p className="text-sm text-gray-300">Drag & drop evidence files here</p>
                  <p className="text-xs text-gray-500 mt-1">or click to browse (max 5MB)</p>
                </div>
              </div>

              <div className="flex justify-end gap-4 mt-8">
                <button type="button" onClick={onClose} disabled={isSubmitting} className="px-6 py-2.5 text-sm font-medium text-gray-300 hover:text-white transition-colors">Cancel</button>
                <NeonButton type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Submit Issue'}
                </NeonButton>
              </div>
            </form>
          </GlassCard>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const Complaints = () => {
  const { user } = useContext(AuthContext);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await api.get('/complaints');
      setComplaints(res.data);
    } catch (error) {
      toast.error('Failed to load complaints');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleComplaintCreated = (newComplaint) => {
    setComplaints([newComplaint, ...complaints]);
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const res = await api.put(`/complaints/${id}/status`, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      setComplaints(complaints.map(c => c.id === id ? { ...c, status: res.data.status } : c));
    } catch (error) {
      toast.error('Failed to update status');
      console.error(error);
    }
  };

  const filteredComplaints = complaints.filter(c => 
    c.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.user_name && c.user_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Complaint Issues</h1>
          <p className="text-gray-400">Manage, track, and resolve system complaints.</p>
        </div>
        <NeonButton onClick={() => setIsModalOpen(true)}>
          <Plus size={18} />
          Report Issue
        </NeonButton>
      </div>

      <GlassCard className="p-0 overflow-hidden">
        <div className="p-6 border-b border-white/10 flex flex-col sm:flex-row justify-between gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by ID, Title, or User..." 
              className="w-full bg-black/40 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-primary/50 transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button onClick={fetchComplaints} className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm text-gray-300 transition-colors">
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm text-gray-300 transition-colors">
              <Filter size={16} />
              Filter
            </button>
          </div>
        </div>

        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-gray-400 text-sm border-b border-white/10">
                <th className="px-6 py-4 font-medium">Issue ID</th>
                <th className="px-6 py-4 font-medium">Title</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Reported By</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Status</th>
                {user?.role === 'admin' && <th className="px-6 py-4 font-medium text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-10 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-10 text-center text-gray-500">
                    No complaints found.
                  </td>
                </tr>
              ) : (
                filteredComplaints.map((complaint) => (
                  <tr key={complaint.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4 text-sm font-medium text-primaryGlow">{complaint.id}</td>
                    <td className="px-6 py-4 text-sm text-white">{complaint.title}</td>
                    <td className="px-6 py-4 text-sm text-gray-400">{complaint.category}</td>
                    <td className="px-6 py-4 text-sm text-gray-400">{complaint.user_name || 'Unknown'}</td>
                    <td className="px-6 py-4 text-sm text-gray-400">{new Date(complaint.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={complaint.status} />
                    </td>
                    {user?.role === 'admin' && (
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {complaint.status !== 'Fixed' && (
                            <button 
                              onClick={() => handleStatusUpdate(complaint.id, 'Fixed')}
                              className="px-2 py-1 text-xs bg-green-500/20 text-green-400 rounded hover:bg-green-500/30 transition-colors"
                            >
                              Resolve
                            </button>
                          )}
                          {complaint.status === 'Floating' && (
                            <button 
                              onClick={() => handleStatusUpdate(complaint.id, 'Stabilizing')}
                              className="px-2 py-1 text-xs bg-yellow-500/20 text-yellow-400 rounded hover:bg-yellow-500/30 transition-colors"
                            >
                              Investigate
                            </button>
                          )}
                          <button className="text-gray-400 hover:text-white transition-colors ml-2" title="View"><Eye size={18} /></button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-white/10 flex items-center justify-between text-sm text-gray-400">
          <div>Showing {filteredComplaints.length} entries</div>
        </div>
      </GlassCard>

      <CreateComplaintModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onComplaintCreated={handleComplaintCreated} />
    </div>
  );
};

export default Complaints;
