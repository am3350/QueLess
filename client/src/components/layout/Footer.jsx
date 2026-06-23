import React from 'react';

export const Footer = () => {
  return (
    <footer className="w-full bg-brand-bgDark border-t border-white/5 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <p className="text-sm text-gray-500">
          &copy; {new Date().getFullYear()} QueueLess Inc. All rights reserved. Skip the wait, save your time.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
