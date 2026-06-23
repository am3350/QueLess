import React from 'react';

export const Input = ({
  label,
  id,
  type = 'text',
  value,
  onChange,
  error,
  placeholder = ' ', // Required space for peer-placeholder-shown selector
  required = false,
  className = '',
  ...props
}) => {
  return (
    <div className={`relative w-full mb-6 group ${error ? 'animate-shake' : ''} ${className}`}>
      <input
        type={type}
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={`block w-full px-4 py-3 bg-white/5 border rounded-lg focus:outline-none focus:ring-2 text-sm text-brand-textDark placeholder-transparent transition-all duration-300 peer ${
          error 
            ? 'border-brand-danger focus:ring-brand-danger/20 focus:border-brand-danger' 
            : 'border-white/10 focus:ring-brand-primary/20 focus:border-brand-primary'
        }`}
        {...props}
      />
      {label && (
        <label
          htmlFor={id}
          className="absolute left-4 top-3.5 text-sm text-gray-400 duration-300 transform -translate-y-7 scale-75 origin-[0] bg-brand-bgDark dark:bg-brand-bgDark px-1.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-7 peer-focus:text-brand-primary pointer-events-none"
        >
          {label}
        </label>
      )}
      {error && (
        <p className="mt-1.5 text-xs text-brand-danger pl-1">{error}</p>
      )}
    </div>
  );
};

export default Input;
