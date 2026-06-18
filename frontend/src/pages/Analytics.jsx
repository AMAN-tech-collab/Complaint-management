import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Activity, TrendingUp, TrendingDown, Users, FileText, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import api from '../api/axios';
import GlassCard from '../components/GlassCard';

const COLORS = ['#4f46e5', '#06b6d4', '#22c55e', '#f59e0b', '#ef4444', '#a855f7'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0f1117]/95 backdrop-blur-xl border border-white/10 p-3 rounded-xl shadow-2xl">
        <p className="text-gray-300 mb-2 font-semibold text-sm">{label}</p>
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

const MetricCard = ({ title, value, icon: Icon, change, color, loading }) => (
  <GlassCard hover className="relative overflow-hidden group">
    <div className={`absolute -right-4 -top-4 w-20 h-20 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity`} style={{ backgroundColor: color }} />
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 rounded-xl" style={{ backgroundColor: `${color}20` }}>
        <Icon size={22} style={{ color }} />
      </div>
      {change !== undefined && (
        <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${change >= 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
          {change >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {Math.abs(change)}%
        </div>
      )}
    </div>
    <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
    {loading ? (
      <div className="h-8 w-20 bg-white/10 animate-pulse rounded-lg" />
    ) : (
      <p className="text-3xl font-bold text-white">{value}</p>
    )}
  </GlassCard>
);

const Analytics = () => {
  const [data, setData] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [analyticsRes, complaintsRes] = await Promise.all([
          api.get('/analytics'),
          api.get('/complaints'),
        ]);

        const complaints = complaintsRes.data;

        // Category breakdown
        const catMap = {};
        complaints.forEach(c => {
          catMap[c.category] = (catMap[c.category] || 0) + 1;
        });
        const categoryData = Object.entries(catMap).map(([name, value]) => ({ name, value }));

        // Priority breakdown
        const prioMap = {};
        complaints.forEach(c => {
          prioMap[c.priority] = (prioMap[c.priority] || 0) + 1;
        });
        const priorityData = Object.entries(prioMap).map(([name, value]) => ({ name, value }));

        // Status breakdown
        const statusData = [
          { name: 'Pending', value: analyticsRes.data.pending, color: '#3b82f6' },
          { name: 'Fixed', value: analyticsRes.data.resolved, color: '#22c55e' },
        ];

        setData({
          ...analyticsRes.data,
          categoryData,
          priorityData,
          statusData,
          complaints,
        });
      } catch (error) {
        console.error('Analytics fetch error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  const resolutionRate = data
    ? data.total > 0 ? Math.round((data.resolved / data.total) * 100) : 0
    : 0;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header with Admin UI */}
      <motion.div variants={itemVariants} className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-amber-500/20 rounded-2xl border border-amber-500/30">
          <Activity size={28} className="text-amber-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">System-wide complaint insights and performance metrics</p>
        </div>
        <div className="ml-auto px-4 py-2 bg-amber-500/10 border border-amber-500/30 rounded-full text-amber-400 text-xs font-bold flex items-center gap-2">
          <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
          Admin Only
        </div>
      </motion.div>

      {/* Metric Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <MetricCard loading={loading} title="Total Complaints" value={data?.total ?? 0} icon={FileText} change={12} color="#4f46e5" />
        <MetricCard loading={loading} title="Pending Issues" value={data?.pending ?? 0} icon={Clock} change={-5} color="#f59e0b" />
        <MetricCard loading={loading} title="Resolved" value={data?.resolved ?? 0} icon={CheckCircle} change={18} color="#22c55e" />
        <MetricCard loading={loading} title="Resolution Rate" value={`${resolutionRate}%`} icon={TrendingUp} color="#06b6d4" />
      </motion.div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Area Chart */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <GlassCard className="h-[350px]">
            <h3 className="text-lg font-bold text-white mb-5">Complaint Volume Over Time</h3>
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="85%">
                <AreaChart data={data?.chartData || []} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                  <XAxis dataKey="name" stroke="#6b7280" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis stroke="#6b7280" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="Complaints" stroke="#818cf8" strokeWidth={2.5} fill="url(#colorVolume)" dot={{ fill: '#818cf8', r: 4 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </GlassCard>
        </motion.div>

        {/* Status Pie */}
        <motion.div variants={itemVariants}>
          <GlassCard className="h-[350px] flex flex-col">
            <h3 className="text-lg font-bold text-white mb-5">Status Breakdown</h3>
            {loading ? (
              <div className="flex items-center justify-center flex-1">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary" />
              </div>
            ) : (
              <div className="flex-1 flex flex-col">
                <ResponsiveContainer width="100%" height="75%">
                  <PieChart>
                    <Pie data={data?.statusData || []} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value" stroke="none">
                      {(data?.statusData || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex justify-center gap-5 mt-2">
                  {(data?.statusData || []).map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-gray-400">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      {item.name}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </GlassCard>
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Category Bar Chart */}
        <motion.div variants={itemVariants}>
          <GlassCard className="h-[300px]">
            <h3 className="text-lg font-bold text-white mb-5">Complaints by Category</h3>
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="80%">
                <BarChart data={data?.categoryData || []} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                  <XAxis dataKey="name" stroke="#6b7280" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                  <YAxis stroke="#6b7280" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff05' }} />
                  <Bar dataKey="value" name="Complaints" radius={[6, 6, 0, 0]}>
                    {(data?.categoryData || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </GlassCard>
        </motion.div>

        {/* Priority Breakdown */}
        <motion.div variants={itemVariants}>
          <GlassCard className="h-[300px]">
            <h3 className="text-lg font-bold text-white mb-5">Complaints by Priority</h3>
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary" />
              </div>
            ) : (
              <div className="space-y-4 mt-2">
                {(data?.priorityData || []).map((item, i) => {
                  const total = data?.total || 1;
                  const pct = Math.round((item.value / total) * 100);
                  const barColor = item.name === 'High' ? '#ef4444' : item.name === 'Medium' ? '#f59e0b' : '#22c55e';
                  return (
                    <div key={i}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-300 font-medium">{item.name}</span>
                        <span className="text-gray-400">{item.value} ({pct}%)</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2.5">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 1, delay: i * 0.2 }}
                          className="h-2.5 rounded-full"
                          style={{ backgroundColor: barColor }}
                        />
                      </div>
                    </div>
                  );
                })}
                {(!data?.priorityData || data.priorityData.length === 0) && (
                  <p className="text-gray-500 text-center mt-8">No data available</p>
                )}
              </div>
            )}
          </GlassCard>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Analytics;
