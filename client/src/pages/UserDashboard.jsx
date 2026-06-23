import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useNotifications } from '../hooks/useNotifications';
import api from '../services/api';
import TokenCard from '../components/features/TokenCard';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import { Calendar, Plus, Clock, History, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export const UserDashboard = () => {
  const { user } = useAuth();
  const socket = useSocket();
  const { checkPositionAlert } = useNotifications();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAppointments = async () => {
    try {
      const response = await api.get('/appointments/me');
      if (response.data.success) {
        setAppointments(response.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Set up socket listener for real-time queue position adjustments
  const activeAppt = appointments.find(a => ['confirmed', 'pending', 'serving'].includes(a.status));

  useEffect(() => {
    if (!socket || !activeAppt) return;

    // Join room for active service
    socket.emit('join:service', { serviceId: activeAppt.serviceId._id });

    const handleQueueUpdate = (data) => {
      if (data.serviceId === activeAppt.serviceId._id) {
        // Refetch appointments to get latest positions
        api.get('/appointments/me').then(response => {
          if (response.data.success) {
            const updatedList = response.data.data;
            setAppointments(updatedList);
            
            // Check for position alerts (if 2 spots away)
            const updatedActive = updatedList.find(a => a._id === activeAppt._id);
            if (updatedActive) {
              checkPositionAlert(updatedActive.queuePosition, updatedActive.tokenNumber);
            }
          }
        });
      }
    };

    socket.on('queue:update', handleQueueUpdate);

    return () => {
      socket.emit('leave:service', { serviceId: activeAppt.serviceId._id });
      socket.off('queue:update', handleQueueUpdate);
    };
  }, [socket, activeAppt?._id, activeAppt?.serviceId?._id]);

  const handleCancel = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this ticket?')) return;
    try {
      const response = await api.post(`/appointments/${appointmentId}/cancel`);
      if (response.data.success) {
        toast.success('Ticket cancelled successfully');
        fetchAppointments();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel appointment');
    }
  };

  // Compute stats
  const completedBookings = appointments.filter(a => a.status === 'completed');
  const totalVisits = completedBookings.length;
  
  const avgWaitTime = totalVisits > 0 
    ? Math.round(completedBookings.reduce((sum, current) => sum + current.estimatedWaitTime, 0) / totalVisits)
    : 0;

  const recentBookings = appointments.slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[75vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Dashboard Greeting Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Hello, {user?.name}</h1>
          <p className="text-gray-400 mt-1">Here is the status of your tickets and booking schedule.</p>
        </div>
        <Link
          to="/book"
          className="flex items-center justify-center space-x-1.5 bg-brand-primary hover:bg-brand-primary/95 text-white text-sm font-semibold px-5 py-3 rounded-xl transition-all duration-300 shadow-lg shadow-brand-primary/20 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Book New Ticket</span>
        </Link>
      </div>

      {/* Grid Layout: Active Token vs Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        {/* Prominent Active Ticket */}
        <div className="lg:col-span-2 flex flex-col justify-start">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
            <Clock className="w-5 h-5 text-brand-primary" />
            <span>Active Queue Token</span>
          </h2>
          {activeAppt ? (
            <TokenCard appointment={activeAppt} onCancel={handleCancel} />
          ) : (
            <div className="glass-card rounded-2xl p-10 text-center flex flex-col items-center justify-center border border-white/5 h-[300px]">
              <div className="p-4 bg-white/5 border border-white/10 rounded-full mb-4 text-gray-500">
                <Calendar className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">No Active Tickets</h3>
              <p className="text-sm text-gray-400 max-w-sm mb-6">
                You do not have any tokens currently waiting in line. Book a new slot to get your position.
              </p>
              <Link
                to="/book"
                className="bg-brand-primary/10 border border-brand-primary/20 hover:bg-brand-primary/20 text-brand-primary font-semibold text-sm px-6 py-2.5 rounded-xl transition-colors duration-200"
              >
                Get Virtual Ticket
              </Link>
            </div>
          )}
        </div>

        {/* Stats & Summaries */}
        <div className="flex flex-col space-y-6">
          <h2 className="text-lg font-bold text-white mb-2 flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-brand-accent" />
            <span>Quick Analytics</span>
          </h2>
          
          {/* Stat 1: Total Visits */}
          <div className="glass-card rounded-2xl p-6 border border-white/5">
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Total Completed Visits</span>
            <h3 className="text-4xl font-extrabold text-white mt-2">{totalVisits}</h3>
            <p className="text-xs text-gray-500 mt-2">Visits served successfully.</p>
          </div>

          {/* Stat 2: Avg Wait Time */}
          <div className="glass-card rounded-2xl p-6 border border-white/5">
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Your Avg Wait Time</span>
            <h3 className="text-4xl font-extrabold text-white mt-2">{avgWaitTime} <span className="text-lg font-normal text-gray-400">mins</span></h3>
            <p className="text-xs text-gray-500 mt-2">Historical counter queue durations.</p>
          </div>
        </div>
      </div>

      {/* Recent Bookings Section */}
      <div className="mt-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <History className="w-5 h-5 text-brand-secondary" />
            <span>Recent Bookings (Last 5)</span>
          </h2>
          <Link to="/history" className="text-xs font-semibold text-brand-primary hover:underline">
            View All History
          </Link>
        </div>

        {recentBookings.length > 0 ? (
          <div className="glass-card border border-white/5 rounded-2xl overflow-hidden shadow-lg">
            {/* Table layout for desktop */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/5 text-xs font-semibold text-gray-400 border-b border-white/5">
                    <th className="p-4 pl-6">Service</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Time Slot</th>
                    <th className="p-4">Token</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm text-brand-textDark">
                  {recentBookings.map((appt) => (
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
                      <td className="p-4 font-bold text-brand-primary">{appt.tokenNumber}</td>
                      <td className="p-4">
                        <Badge status={appt.status}>{appt.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Card list layout for mobile screens */}
            <div className="block md:hidden divide-y divide-white/5">
              {recentBookings.map((appt) => (
                <div key={appt._id} className="p-5 flex flex-col space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white text-sm">{appt.serviceId?.name}</span>
                    <Badge status={appt.status}>{appt.status}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>
                      {new Date(appt.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                    <span className="font-mono">{appt.timeSlot}</span>
                    <span className="font-bold text-brand-primary">{appt.tokenNumber}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="glass-card border border-white/5 rounded-2xl p-8 text-center text-gray-500">
            No bookings found. Try booking a ticket!
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
