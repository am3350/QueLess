import React, { useState, useEffect } from 'react';

/**
 * Live countdown timer that ticks down seconds and updates if the wait time changes.
 * @param {number} estimatedWaitTime - wait time in minutes
 */
export const CountdownTimer = ({ estimatedWaitTime }) => {
  const [timeLeft, setTimeLeft] = useState(estimatedWaitTime * 60);

  // Sync with prop updates from Socket.io events
  useEffect(() => {
    setTimeLeft(estimatedWaitTime * 60);
  }, [estimatedWaitTime]);

  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds) => {
    if (seconds <= 0) return '00:00';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center bg-brand-bgDark/45 rounded-xl border border-white/5 py-4 px-6">
      <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">
        Estimated Arrival
      </span>
      <span className="text-3xl font-mono font-bold tracking-tight text-brand-primary">
        {formatTime(timeLeft)}
      </span>
    </div>
  );
};

export default CountdownTimer;
