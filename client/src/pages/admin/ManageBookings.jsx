import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { CalendarRange, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export const ManageBookings = () => {
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter states
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  const fetchData = async () => {
    try {
      const [apptsRes, servicesRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/services')
      ]);

      if (apptsRes.data.success) {
        setAppointments(apptsRes.data.data);
      }
      if (servicesRes.data.success) {
        setServices(servicesRes.data.data);
      }
    } catch (err) {
      toast.error('Failed to load bookings log');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      const response = await api.post(`/appointments/${id}/cancel`);
      if (response.data.success) {
        toast.success('Booking cancelled successfully');
        fetchData();
      }
    } catch (err) {
      toast.error('Failed to cancel booking');
    }
  };

  // Local client filtering based on state
  const filteredAppointments = appointments.filter(appt => {
    const userName = appt.userId?.name?.toLowerCase() || '';
    const userPhone = appt.userId?.phone || '';
    const userEmail = appt.userId?.email?.toLowerCase() || '';
    const matchesSearch = 
      userName.includes(search.toLowerCase()) || 
      userPhone.includes(search) ||
      userEmail.includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'all' || appt.status === statusFilter;
    const matchesService = serviceFilter === 'all' || appt.serviceId?._id === serviceFilter;
    
    let matchesDate = true;
    if (dateFilter) {
      const apptDateStr = new Date(appt.date).toISOString().split('T')[0];
      matchesDate = apptDateStr === dateFilter;
    }

    return matchesSearch && matchesStatus && matchesService && matchesDate;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[75vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Title */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white">Manage Bookings</h1>
        <p className="text-gray-400 mt-1">Review, search, and cancel appointment tokens.</p>
      </div>

      {/* Filter and Search Panel */}
      <div className="glass-card border border-white/5 p-6 rounded-2xl mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Search */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search name, phone, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-brand-textDark placeholder-gray-500 focus:outline-none focus:border-brand-primary transition-colors"
          />
        </div>

        {/* Status */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="block w-full px-3 py-2.5 bg-brand-surfDark border border-white/10 rounded-xl text-xs text-brand-textDark focus:outline-none focus:border-brand-primary"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="serving">Serving</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>

        {/* Service */}
        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="block w-full px-3 py-2.5 bg-brand-surfDark border border-white/10 rounded-xl text-xs text-brand-textDark focus:outline-none focus:border-brand-primary"
        >
          <option value="all">All Services</option>
          {services.map(s => (
            <option key={s._id} value={s._id}>{s.name}</option>
          ))}
        </select>

        {/* Date Filter */}
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="block w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-brand-textDark focus:outline-none focus:border-brand-primary"
        />

        {/* Reset */}
        <Button
          onClick={() => {
            setSearch('');
            setStatusFilter('all');
            setServiceFilter('all');
            setDateFilter('');
          }}
          variant="outline"
          className="py-2.5 text-xs"
        >
          Reset Filters
        </Button>
      </div>

      {/* Booking List Table */}
      {filteredAppointments.length > 0 ? (
        <div className="glass-card border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-xs font-semibold text-gray-400 border-b border-white/5">
                  <th className="p-4 pl-6">Client Details</th>
                  <th className="p-4">Service</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Time Slot</th>
                  <th className="p-4">Token</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm text-brand-textDark">
                {filteredAppointments.map(appt => (
                  <tr key={appt._id} className="hover:bg-white/3 transition-colors">
                    <td className="p-4 pl-6">
                      <div className="font-bold text-white">{appt.userId?.name}</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">
                        {appt.userId?.phone} | {appt.userId?.email}
                      </div>
                    </td>
                    <td className="p-4 font-semibold">{appt.serviceId?.name}</td>
                    <td className="p-4">
                      {new Date(appt.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="p-4 font-mono text-xs">{appt.timeSlot}</td>
                    <td className="p-4 font-bold text-brand-primary font-mono">{appt.tokenNumber}</td>
                    <td className="p-4">
                      <Badge status={appt.status}>{appt.status}</Badge>
                    </td>
                    <td className="p-4 pr-6 text-right">
                      {['confirmed', 'pending', 'serving'].includes(appt.status) && (
                        <button
                          onClick={() => handleCancel(appt._id)}
                          className="text-gray-500 hover:text-brand-danger transition-colors p-2 rounded-lg hover:bg-brand-danger/5"
                          title="Force Cancel"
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
        </div>
      ) : (
        <div className="glass-card border border-white/5 rounded-3xl p-16 text-center flex flex-col items-center justify-center">
          <div className="p-4 bg-white/5 border border-white/10 rounded-full mb-4 text-gray-600">
            <CalendarRange className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-1">No Bookings Found</h3>
          <p className="text-sm text-gray-400 max-w-xs">
            No reservations match your current search constraints.
          </p>
        </div>
      )}
    </div>
  );
};

export default ManageBookings;
