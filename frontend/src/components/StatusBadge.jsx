import React from 'react';

const StatusBadge = ({ status }) => {
  const statusConfig = {
    Floating: { color: 'text-floating', bg: 'bg-floating/10', border: 'border-floating/20', shadow: 'shadow-[0_0_10px_rgba(59,130,246,0.3)]' },
    Stabilizing: { color: 'text-stabilizing', bg: 'bg-stabilizing/10', border: 'border-stabilizing/20', shadow: 'shadow-[0_0_10px_rgba(234,179,8,0.3)]' },
    Fixed: { color: 'text-fixed', bg: 'bg-fixed/10', border: 'border-fixed/20', shadow: 'shadow-[0_0_10px_rgba(34,197,94,0.3)]' }
  };

  const config = statusConfig[status] || statusConfig['Floating'];

  return (
    <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${config.color} ${config.bg} ${config.border} ${config.shadow} backdrop-blur-md flex items-center gap-1.5 w-fit`}>
      <span className={`w-1.5 h-1.5 rounded-full bg-current animate-pulse`}></span>
      {status}
    </span>
  );
};

export default StatusBadge;
