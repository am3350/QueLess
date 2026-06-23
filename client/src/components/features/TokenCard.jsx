import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Users, Ban } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import CountdownTimer from './CountdownTimer';

export const TokenCard = ({ appointment, onCancel }) => {
  if (!appointment) return null;

  const {
    _id,
    tokenNumber,
    serviceId,
    date,
    timeSlot,
    status,
    queuePosition,
    estimatedWaitTime
  } = appointment;

  const serviceName = serviceId?.name || 'Service Department';

  // Animate the token container with spring physics on load
  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 260,
        damping: 20
      }
    }
  };

  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover={{ y: -2 }}
      className="glass-card bg-brand-surfDark border border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden"
    >
      {/* Visual Accent Corner Glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-white mb-1">{serviceName}</h3>
          <div className="flex items-center space-x-2 text-xs text-gray-400">
            <Calendar className="w-3.5 h-3.5 text-brand-primary" />
            <span>{formattedDate}</span>
            <span>•</span>
            <Clock className="w-3.5 h-3.5 text-brand-primary" />
            <span>{timeSlot}</span>
          </div>
        </div>
        <Badge status={status}>{status}</Badge>
      </div>

      {/* Active Token Number */}
      <div className="flex flex-col items-center justify-center py-6 border-y border-white/5 my-4">
        <span className="text-xs text-gray-500 font-medium uppercase tracking-widest mb-1">
          Your Ticket Number
        </span>
        <motion.h1
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 15 }}
          className="text-5xl md:text-6xl font-extrabold tracking-wider text-white"
        >
          {tokenNumber}
        </motion.h1>
      </div>

      {/* Queue Details / Tickers */}
      {['confirmed', 'pending', 'serving'].includes(status) && (
        <div className="grid grid-cols-2 gap-4 mt-6">
          {/* Queue Position */}
          <div className="flex flex-col items-center justify-center bg-brand-bgDark/45 rounded-xl border border-white/5 py-4 px-6">
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1 flex items-center space-x-1">
              <Users className="w-3.5 h-3.5 mr-1 text-brand-secondary" />
              <span>Position</span>
            </span>
            <span className="text-3xl font-bold text-brand-secondary">
              {status === 'serving' ? '0' : queuePosition}
            </span>
            {status !== 'serving' && (
              <span className="text-[10px] text-gray-500 mt-1">
                {queuePosition > 1 ? `${queuePosition - 1} ahead of you` : 'You are next!'}
              </span>
            )}
          </div>

          {/* Wait Time Countdown */}
          {status !== 'serving' ? (
            <CountdownTimer estimatedWaitTime={estimatedWaitTime} />
          ) : (
            <div className="flex flex-col items-center justify-center bg-brand-accent/5 rounded-xl border border-brand-accent/25 py-4 px-6">
              <span className="text-xs text-brand-accent font-semibold uppercase tracking-wider mb-1">
                Serving Status
              </span>
              <span className="text-xl font-bold text-brand-accent animate-pulse">
                Proceed Now
              </span>
            </div>
          )}
        </div>
      )}

      {/* Cancellation CTA */}
      {['confirmed', 'pending'].includes(status) && onCancel && (
        <div className="mt-6 flex justify-end">
          <button
            onClick={() => onCancel(_id)}
            className="flex items-center space-x-1 text-xs text-gray-500 hover:text-brand-danger transition-colors py-1.5 px-3 hover:bg-brand-danger/5 rounded-lg border border-transparent hover:border-brand-danger/10"
          >
            <Ban className="w-3.5 h-3.5" />
            <span>Cancel Ticket</span>
          </button>
        </div>
      )}
    </motion.div>
  );
};

export default TokenCard;
