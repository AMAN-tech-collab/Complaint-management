import React, { useState, useEffect, useContext } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AlertCircle, Clock, CheckCircle, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import AnimatedCounter from '../components/AnimatedCounter';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';

const StatCard = ({ title, value, icon: Icon, trend, trendValue, colorClass, loading }) => (
  <GlassCard hover className="relative overflow-hidden group h-full">
    <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full blur-2xl opacity-20 ${colorClass.bg} group-hover:opacity-40 transition-opacity`}></div>
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl ${colorClass.bg} ${colorClass.text} bg-opacity-10 backdrop-blur-md`}>
        <Icon size={24} />
      </div>
      <div className={`flex items-center gap-1 text-sm font-medium ${trend === 'up' ? 'text-red-400' : 'text-green-400'}`}>
        {trend === 'up' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
        {trendValue}%
      </div>
    </div>
    <h3 className="text-gray-400 font-medium mb-1">{title}</h3>
    <div className="text-3xl font-bold text-white">
      {loading ? (
        <div className="h-9 w-16 bg-white/10 animate-pulse rounded"></div>
      ) : (
        <AnimatedCounter value={value} />
      )}
    </div>
  </GlassCard>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface/90 backdrop-blur-xl border border-white/10 p-3 rounded-lg shadow-xl">
        <p className="text-gray-300 mb-1 font-medium">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm font-bold" style={{ color: entry.color || entry.fill }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    pending: 0,
    chartData: []
  });
  const [recentComplaints, setRecentComplaints] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [analyticsRes, complaintsRes] = await Promise.all([
          api.get('/analytics'),
          api.get('/complaints')
        ]);
        
        setStats(analyticsRes.data);
        // Only take the 5 most recent for activity feed
        setRecentComplaints(complaintsRes.data.slice(0, 5));
      } catch (error) {
        console.error('Error fetching dashboard data', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const dataByStatus = [
    { name: 'Pending', value: stats.pending, color: '#3b82f6' },
    { name: 'Fixed', value: stats.resolved, color: '#22c55e' },
  ];

  // Derive categories from recent complaints (simplified for demo)
  const categoryCounts = recentComplaints.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {});
  
  const dataByCategory = Object.keys(categoryCounts).length > 0 
    ? Object.entries(categoryCounts).map(([name, value]) => ({ name, value }))
    : [{ name: 'None', value: 0 }];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Complaint Dashboard</h1>
          <p className="text-gray-400">Welcome back, {user?.name || 'Commander'}. Here's what's happening today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <motion.div variants={itemVariants}>
          <StatCard loading={loading} title="Total Issues" value={stats.total} icon={AlertCircle} trend="up" trendValue={12} colorClass={{ bg: 'bg-primary', text: 'text-primary' }} />
        </motion.div>
        <motion.div variants={itemVariants}>
          <StatCard loading={loading} title="Pending Issues" value={stats.pending} icon={Clock} trend="down" trendValue={5} colorClass={{ bg: 'bg-floating', text: 'text-floating' }} />
        </motion.div>
        <motion.div variants={itemVariants}>
          <StatCard loading={loading} title="Fixed Issues" value={stats.resolved} icon={CheckCircle} trend="up" trendValue={18} colorClass={{ bg: 'bg-fixed', text: 'text-fixed' }} />
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <GlassCard className="h-[400px]">
            <h3 className="text-lg font-bold text-white mb-6">Complaint Volume Over Time</h3>
            {loading ? (
              <div className="w-full h-full flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorComplaints" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="name" stroke="#9ca3af" axisLine={false} tickLine={false} />
                  <YAxis stroke="#9ca3af" axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="Complaints" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorComplaints)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </GlassCard>
        </motion.div>

        <motion.div variants={itemVariants}>
          <GlassCard className="h-[400px]">
            <h3 className="text-lg font-bold text-white mb-6">Status Distribution</h3>
            {loading ? (
              <div className="w-full h-full flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="80%">
                  <PieChart>
                    <Pie
                      data={dataByStatus}
                      cx="50%"
                      cy="45%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {dataByStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex justify-center gap-4 mt-4">
                  {dataByStatus.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-gray-400">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></span>
                      {item.name}
                    </div>
                  ))}
                </div>
              </>
            )}
          </GlassCard>
        </motion.div>

        <motion.div variants={itemVariants} className="lg:col-span-2">
          <GlassCard className="h-[400px]">
            <h3 className="text-lg font-bold text-white mb-6">Recent Issues by Category</h3>
            {loading ? (
              <div className="w-full h-full flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dataByCategory} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="name" stroke="#9ca3af" axisLine={false} tickLine={false} />
                  <YAxis stroke="#9ca3af" axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff05' }} />
                  <Bar dataKey="value" fill="#06b6d4" radius={[6, 6, 0, 0]}>
                    {dataByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#06b6d4' : '#4f46e5'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </GlassCard>
        </motion.div>

        <motion.div variants={itemVariants}>
          <GlassCard className="h-[400px] overflow-hidden flex flex-col">
            <h3 className="text-lg font-bold text-white mb-6">Recent Complaints</h3>
            <div className="flex-1 overflow-y-auto pr-2 space-y-4">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="animate-pulse flex items-start gap-3 p-3 rounded-xl bg-white/5">
                      <div className="w-8 h-8 rounded-full bg-white/10"></div>
                      <div className="flex-1">
                        <div className="h-4 bg-white/10 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-white/10 rounded w-1/2"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : recentComplaints.length === 0 ? (
                <div className="text-center text-gray-500 mt-10">No recent complaints found.</div>
              ) : (
                recentComplaints.map((complaint) => (
                  <div key={complaint.id} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 text-primaryGlow font-bold text-sm">
                      {complaint.user_name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className="text-sm text-white line-clamp-1">
                        <span className="font-medium text-primaryGlow">{complaint.id}</span> - {complaint.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-500">{new Date(complaint.created_at).toLocaleDateString()}</span>
                        <span className="w-1 h-1 rounded-full bg-gray-600"></span>
                        <span className={`text-xs font-medium ${complaint.status === 'Fixed' ? 'text-green-400' : 'text-blue-400'}`}>{complaint.status}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
