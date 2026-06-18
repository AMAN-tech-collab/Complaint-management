import React from 'react';
import { motion } from 'framer-motion';

const NeonButton = ({ children, onClick, variant = 'primary', className = '', type = 'button', disabled = false }) => {
  const baseClasses = "relative inline-flex items-center justify-center px-6 py-2.5 overflow-hidden font-medium rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "text-white bg-primary/80 hover:bg-primary shadow-[0_0_15px_rgba(79,70,229,0.5)] hover:shadow-[0_0_25px_rgba(129,140,248,0.8)] border border-primaryGlow/50",
    secondary: "text-white bg-secondary/80 hover:bg-secondary shadow-[0_0_15px_rgba(147,51,234,0.5)] hover:shadow-[0_0_25px_rgba(192,132,252,0.8)] border border-secondaryGlow/50",
    outline: "text-primaryGlow border-2 border-primaryGlow hover:bg-primaryGlow/10 shadow-[0_0_10px_rgba(129,140,248,0.3)]"
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variants[variant]} ${className}`}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <span className="relative z-10 flex items-center gap-2">
        {children}
      </span>
      <div className="absolute inset-0 h-full w-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full hover:animate-[shimmer_1.5s_infinite]"></div>
    </motion.button>
  );
};

export default NeonButton;
