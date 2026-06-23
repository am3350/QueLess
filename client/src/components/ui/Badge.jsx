import React from 'react';

export const Badge = ({ children, status = 'default', className = '' }) => {
  const baseStyle = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide border';

  const styles = {
    default: 'bg-white/5 border-white/10 text-brand-textDark',
    pending: 'bg-brand-warning/10 border-brand-warning/20 text-brand-warning',
    confirmed: 'bg-brand-primary/10 border-brand-primary/20 text-brand-primary',
    serving: 'bg-brand-accent/15 border-brand-accent/25 text-brand-accent',
    completed: 'bg-brand-accent/10 border-brand-accent/20 text-brand-accent',
    cancelled: 'bg-brand-danger/10 border-brand-danger/20 text-brand-danger'
  };

  const currentStyle = styles[status.toLowerCase()] || styles.default;

  return (
    <span className={`${baseStyle} ${currentStyle} ${className}`}>
      {children || status}
    </span>
  );
};

export default Badge;
