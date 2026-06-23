import React from 'react';
import { motion } from 'framer-motion';

export const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  className = '',
  ...props
}) => {
  const baseStyle = 'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-brand-primary hover:bg-brand-primary/95 text-white focus:ring-brand-primary focus:ring-offset-brand-bgDark shadow-lg shadow-brand-primary/20',
    secondary: 'bg-brand-secondary hover:bg-brand-secondary/95 text-white focus:ring-brand-secondary focus:ring-offset-brand-bgDark shadow-lg shadow-brand-secondary/20',
    accent: 'bg-brand-accent hover:bg-brand-accent/95 text-white focus:ring-brand-accent focus:ring-offset-brand-bgDark shadow-lg shadow-brand-accent/20',
    danger: 'bg-brand-danger hover:bg-brand-danger/95 text-white focus:ring-brand-danger focus:ring-offset-brand-bgDark shadow-lg shadow-brand-danger/20',
    outline: 'border border-white/10 hover:bg-white/5 text-brand-textDark focus:ring-white/20 focus:ring-offset-brand-bgDark'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={!disabled && !loading ? { scale: 1.02, y: -1 } : {}}
      whileTap={!disabled && !loading ? { scale: 0.98 } : {}}
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Loading...
        </>
      ) : children}
    </motion.button>
  );
};

export default Button;
