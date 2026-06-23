import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import Button from '../components/ui/Button';
import { Calendar, Trash2, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export const BookingHistory = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchHistory = async () => {
    try {
      const response = await api.get('/appointments/me');
      if (response.data.success) {
        setAppointments(response.data.data);
      }
    } catch (err) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this ticket?')) return;
    try {
      const response = await api.post(`/appointments/${id}/cancel`);
      if (response.data.success) {
        toast.success('Ticket cancelled successfully');
        fetchHistory();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel appointment');
    }
  };

  // Filtering Logic
  const filteredAppointments = appointments.filter(appt => {
    if (filter === 'all') return true;
    if (filter === 'upcoming') return ['confirmed', 'pending', 'serving'].includes(appt.status);
    return appt.status === filter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[75vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Title */}
      <div className="mb-8">
        <Link
          to="/dashboard"
          className="flex items-center space-x-1 text-xs text-gray-400 hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Dashboard</span>
        </Link>
        <h1 className="text-3xl font-extrabold text-white">Booking History</h1>
        <p className="text-gray-400 mt-1">Review all your previous tokens and scheduled visits.</p>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-white/5 pb-4">
        {['all', 'upcoming', 'completed', 'cancelled'].map(item => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-200 border ${
              filter === item
                ? 'bg-brand-primary border-brand-primary text-white'
                : 'bg-transparent border-white/5 text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Main List */}
      {filteredAppointments.length > 0 ? (
        <div className="glass-card border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-xs font-semibold text-gray-400 border-b border-white/5">
                  <th className="p-4 pl-6">Service</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Time Slot</th>
                  <th className="p-4">Token</th>
                  <th className="p-4">Estimated Wait</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm text-brand-textDark">
                {filteredAppointments.map(appt => (
                  <tr key={appt._id} className="hover:bg-white/3 transition-colors">
                    <td className="p-4 pl-6 font-semibold">{appt.serviceId?.name}</td>
                    <td className="p-4">
                      {new Date(appt.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="p-4 font-mono text-xs">{appt.timeSlot}</td>
                    <td className="p-4 font-bold text-brand-primary font-mono">{appt.tokenNumber}</td>
                    <td className="p-4 text-gray-400">
                      {appt.status === 'completed' 
                        ? 'Served' 
                        : appt.status === 'cancelled' 
                          ? '-' 
                          : `${appt.estimatedWaitTime} mins`}
                    </td>
                    <td className="p-4">
                      <Badge status={appt.status}>{appt.status}</Badge>
                    </td>
                    <td className="p-4 pr-6 text-right">
                      {['confirmed', 'pending'].includes(appt.status) && (
                        <button
                          onClick={() => handleCancel(appt._id)}
                          className="text-gray-500 hover:text-brand-danger transition-colors p-1.5 rounded-lg hover:bg-brand-danger/5"
                          title="Cancel Ticket"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View */}
          <div className="block md:hidden divide-y divide-white/5">
            {filteredAppointments.map(appt => (
              <div key={appt._id} className="p-5 flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white text-sm">{appt.serviceId?.name}</span>
                  <Badge status={appt.status}>{appt.status}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-y-1 text-xs text-gray-400">
                  <span>Date:</span>
                  <span className="text-white text-right">
                    {new Date(appt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  <span>Time Slot:</span>
                  <span className="text-white text-right font-mono">{appt.timeSlot}</span>
                  <span>Token Number:</span>
                  <span className="text-brand-primary text-right font-bold font-mono">{appt.tokenNumber}</span>
                  {['confirmed', 'pending'].includes(appt.status) && (
                    <>
                      <span>Wait Time:</span>
                      <span className="text-white text-right">{appt.estimatedWaitTime} mins</span>
                    </>
                  )}
                </div>
                {['confirmed', 'pending'].includes(appt.status) && (
                  <div className="flex justify-end pt-2">
                    <Button
                      onClick={() => handleCancel(appt._id)}
                      variant="danger"
                      size="sm"
                      className="flex items-center space-x-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Cancel Token</span>
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="glass-card border border-white/5 rounded-3xl p-16 text-center flex flex-col items-center justify-center">
          <div className="p-4 bg-white/5 border border-white/10 rounded-full mb-4 text-gray-500">
            <Calendar className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">No Bookings Found</h3>
          <p className="text-sm text-gray-400 max-w-sm mb-6">
            You don't have any bookings matching this filter.
          </p>
          <Link
            to="/book"
            className="bg-brand-primary hover:bg-brand-primary/95 text-white font-semibold text-sm px-6 py-3 rounded-xl transition-all"
          >
            Book Appointment Now
          </Link>
        </div>
      )}
    </div>
  );
};

export default BookingHistory;
