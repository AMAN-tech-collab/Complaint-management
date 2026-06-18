import React from 'react';
import { motion } from 'framer-motion';

const GlassCard = ({ children, className = '', hover = false, ...props }) => {
  return (
    <motion.div
      className={`glass-panel p-6 ${hover ? 'glass-panel-hover cursor-pointer' : ''} ${className}`}
      whileHover={hover ? { scale: 1.02, translateY: -5 } : {}}
      transition={{ type: 'spring', stiffness: 300 }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default GlassCard;
