import React, { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import {
  Settings as SettingsIcon, Bell, Shield, Database, Palette, Globe,
  Save, RefreshCw, Check, Info, Moon, Sun, Zap,
  Lock, Key, AlertTriangle, Server
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';


const SectionCard = ({ icon: Icon, title, description, color, children }) => (
  <div className="glass-panel">
    <div className="flex items-start gap-4 pb-5 mb-5 border-b border-white/10">
      <div className="p-2.5 rounded-xl shrink-0" style={{ backgroundColor: `${color}20` }}>
        <Icon size={20} style={{ color }} />
      </div>
      <div>
        <h3 className="text-white font-bold text-base">{title}</h3>
        <p className="text-gray-400 text-xs mt-0.5">{description}</p>
      </div>
    </div>
    {children}
  </div>
);

const ToggleSwitch = ({ enabled, onChange, label, description }) => (
  <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
    <div>
      <p className="text-white text-sm font-medium">{label}</p>
      {description && <p className="text-gray-500 text-xs mt-0.5">{description}</p>}
    </div>
    <button
      onClick={() => onChange(!enabled)}
      className={`relative w-12 h-6 rounded-full transition-all duration-300 focus:outline-none ${
        enabled ? 'bg-amber-500' : 'bg-white/10'
      }`}
    >
      <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-300 ${
        enabled ? 'left-7' : 'left-1'
      }`} />
    </button>
  </div>
);

const SettingsPage = () => {
  const { user } = useContext(AuthContext);

  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    newComplaint: true,
    statusUpdates: true,
    weeklyReport: false,
    systemAlerts: true,
  });

  const [security, setSecurity] = useState({
    twoFactor: false,
    sessionTimeout: true,
    loginAlerts: true,
    ipWhitelist: false,
  });

  const [system, setSystem] = useState({
    maintenanceMode: false,
    debugLogging: false,
    autoBackup: true,
    rateLimiting: true,
  });

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    // Simulate save
    await new Promise(r => setTimeout(r, 1200));
    setSaving(false);
    setSaved(true);
    toast.success('Settings saved successfully!');
    setTimeout(() => setSaved(false), 3000);
  };

  const toggleNotif = (key) => setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  const toggleSecurity = (key) => setSecurity(prev => ({ ...prev, [key]: !prev[key] }));
  const toggleSystem = (key) => setSystem(prev => ({ ...prev, [key]: !prev[key] }));

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 280, damping: 22 } }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6 max-w-4xl">

      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-violet-500/20 rounded-2xl border border-violet-500/30">
            <SettingsIcon size={28} className="text-violet-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">System Settings</h1>
            <p className="text-gray-400 text-sm mt-0.5">Configure system behavior and preferences</p>
          </div>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className={`sm:ml-auto flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
            saved
              ? 'bg-green-500/20 border border-green-500/40 text-green-400'
              : 'bg-amber-500/20 border border-amber-500/40 text-amber-400 hover:bg-amber-500/30'
          } disabled:opacity-70`}
        >
          {saving ? (
            <><RefreshCw size={15} className="animate-spin" /> Saving...</>
          ) : saved ? (
            <><Check size={15} /> Saved!</>
          ) : (
            <><Save size={15} /> Save Changes</>
          )}
        </button>
      </motion.div>

      {/* Admin Info Card */}
      <motion.div variants={itemVariants} className="glass-panel border border-amber-500/20 flex items-center gap-4 p-4">
        <div className="p-2.5 bg-amber-500/20 rounded-xl">
          <Zap size={18} className="text-amber-400" />
        </div>
        <div>
          <p className="text-white text-sm font-semibold">Admin Configuration Mode</p>
          <p className="text-gray-400 text-xs">Logged in as <span className="text-amber-400 font-bold">{user?.name}</span> — Changes apply system-wide</p>
        </div>
        <div className="ml-auto px-3 py-1.5 bg-amber-500/10 border border-amber-500/30 rounded-full text-amber-400 text-xs font-bold">
          ⚡ Admin
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Notifications */}
        <motion.div variants={itemVariants}>
          <SectionCard
            icon={Bell}
            title="Notifications"
            description="Control what alerts and emails are sent"
            color="#f59e0b"
          >
            <ToggleSwitch enabled={notifications.emailAlerts} onChange={() => toggleNotif('emailAlerts')} label="Email Alerts" description="Receive alerts via email" />
            <ToggleSwitch enabled={notifications.newComplaint} onChange={() => toggleNotif('newComplaint')} label="New Complaint Alerts" description="When a new complaint is submitted" />
            <ToggleSwitch enabled={notifications.statusUpdates} onChange={() => toggleNotif('statusUpdates')} label="Status Update Alerts" description="When a complaint status changes" />
            <ToggleSwitch enabled={notifications.weeklyReport} onChange={() => toggleNotif('weeklyReport')} label="Weekly Report" description="Get a weekly summary email" />
            <ToggleSwitch enabled={notifications.systemAlerts} onChange={() => toggleNotif('systemAlerts')} label="System Alerts" description="Critical system notifications" />
          </SectionCard>
        </motion.div>

        {/* Security */}
        <motion.div variants={itemVariants}>
          <SectionCard
            icon={Lock}
            title="Security"
            description="Authentication and access controls"
            color="#6366f1"
          >
            <ToggleSwitch enabled={security.twoFactor} onChange={() => toggleSecurity('twoFactor')} label="Two-Factor Auth" description="Require 2FA for all admin users" />
            <ToggleSwitch enabled={security.sessionTimeout} onChange={() => toggleSecurity('sessionTimeout')} label="Session Timeout" description="Auto-logout after 24 hours" />
            <ToggleSwitch enabled={security.loginAlerts} onChange={() => toggleSecurity('loginAlerts')} label="Login Alerts" description="Alert on new device logins" />
            <ToggleSwitch enabled={security.ipWhitelist} onChange={() => toggleSecurity('ipWhitelist')} label="IP Whitelist" description="Restrict access to specific IPs" />
          </SectionCard>
        </motion.div>

        {/* System */}
        <motion.div variants={itemVariants}>
          <SectionCard
            icon={Server}
            title="System"
            description="Backend system configuration"
            color="#06b6d4"
          >
            <ToggleSwitch enabled={system.maintenanceMode} onChange={() => toggleSystem('maintenanceMode')} label="Maintenance Mode" description="Temporarily disable user access" />
            <ToggleSwitch enabled={system.debugLogging} onChange={() => toggleSystem('debugLogging')} label="Debug Logging" description="Enable verbose server logs" />
            <ToggleSwitch enabled={system.autoBackup} onChange={() => toggleSystem('autoBackup')} label="Auto Backup" description="Daily database backups" />
            <ToggleSwitch enabled={system.rateLimiting} onChange={() => toggleSystem('rateLimiting')} label="Rate Limiting" description="Protect API from abuse" />
          </SectionCard>
        </motion.div>

        {/* Danger Zone */}
        <motion.div variants={itemVariants}>
          <SectionCard
            icon={AlertTriangle}
            title="Danger Zone"
            description="Irreversible and destructive actions"
            color="#ef4444"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-red-500/5 border border-red-500/20">
                <div>
                  <p className="text-white text-sm font-semibold">Clear All Logs</p>
                  <p className="text-gray-500 text-xs">Permanently delete activity logs</p>
                </div>
                <button
                  onClick={() => toast.error('Feature disabled in demo mode')}
                  className="px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-bold hover:bg-red-500/30 transition-all"
                >
                  Clear Logs
                </button>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-red-500/5 border border-red-500/20">
                <div>
                  <p className="text-white text-sm font-semibold">Reset System</p>
                  <p className="text-gray-500 text-xs">Delete all data (cannot be undone)</p>
                </div>
                <button
                  onClick={() => toast.error('Feature disabled in demo mode')}
                  className="px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-bold hover:bg-red-500/30 transition-all"
                >
                  Reset
                </button>
              </div>
            </div>
          </SectionCard>
        </motion.div>
      </div>

      {/* System Info */}
      <motion.div variants={itemVariants} className="glass-panel border border-white/5">
        <div className="flex items-center gap-3 mb-4">
          <Info size={16} className="text-gray-500" />
          <h3 className="text-gray-400 text-sm font-semibold uppercase tracking-wider">System Information</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Version', value: 'v2.0.0' },
            { label: 'Database', value: 'MySQL' },
            { label: 'Backend', value: 'Node.js' },
            { label: 'Frontend', value: 'React + Vite' },
          ].map((item, i) => (
            <div key={i} className="bg-white/5 rounded-xl p-3 border border-white/5">
              <p className="text-gray-500 text-xs mb-1">{item.label}</p>
              <p className="text-white font-bold text-sm">{item.value}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SettingsPage;
