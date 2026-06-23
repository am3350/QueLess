import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Users, Calendar, Clock, Activity, CheckCircle, Radio, Play, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});

  const fetchData = async () => {
    try {
      const [statsRes, servicesRes] = await Promise.all([
        api.get('/analytics/dashboard'),
        api.get('/services')
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data.data.stats);
      }
      if (servicesRes.data.success) {
        // Fetch queue statuses for each service to show live wait metrics
        const list = servicesRes.data.data || [];
        if (Array.isArray(list)) {
          const serviceStatusPromises = list.map(async (s) => {
            try {
              const statusRes = await api.get(`/queue/status/${s._id}`);
              return {
                ...s,
                currentlyServing: statusRes.data?.data?.currentlyServing || null,
                waitingQueue: statusRes.data?.data?.waitingQueue || []
              };
            } catch (e) {
              return { ...s, currentlyServing: null, waitingQueue: [] };
            }
          });
          const fullServices = await Promise.all(serviceStatusPromises);
          setServices(fullServices);
        }
      }
    } catch (err) {
      toast.error('Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Poll updates every 15 seconds as a fallback
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleCallNext = async (serviceId, serviceName) => {
    try {
      setActionLoading(prev => ({ ...prev, [serviceId]: true }));
      const response = await api.post('/queue/next', { serviceId });
      
      if (response.data.success) {
        if (response.data.data) {
          toast.success(`Called token ${response.data.data.tokenNumber} for ${serviceName}`);
        } else {
          toast.success(`No waiting customers in ${serviceName}`);
        }
        fetchData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to advance queue');
    } finally {
      setActionLoading(prev => ({ ...prev, [serviceId]: false }));
    }
  };

  const handleComplete = async (appointmentId) => {
    try {
      const response = await api.post(`/queue/complete/${appointmentId}`);
      if (response.data.success) {
        toast.success('Token marked as completed');
        fetchData();
      }
    } catch (err) {
      toast.error('Failed to complete token');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[75vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  const statCards = [
    { name: 'Active Queue Size', value: stats?.activeQueue || 0, icon: Users, color: 'text-brand-primary', bg: 'bg-brand-primary/10' },
    { name: "Today's Bookings", value: stats?.totalAppointments || 0, icon: Calendar, color: 'text-brand-secondary', bg: 'bg-brand-secondary/10' },
    { name: 'Avg Est Wait Time', value: `${stats?.avgWaitTime || 0}m`, icon: Clock, color: 'text-brand-warning', bg: 'bg-brand-warning/10' },
    { name: 'Completion Rate', value: `${stats?.completionRate || 0}%`, icon: CheckCircle, color: 'text-brand-accent', bg: 'bg-brand-accent/10' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Title */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white">Admin Overview</h1>
        <p className="text-gray-400 mt-1">Live business diagnostics and queue progression controls.</p>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="glass-card rounded-2xl p-6 border border-white/5 flex items-center space-x-4">
              <div className={`p-3.5 rounded-xl ${card.bg} ${card.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block">{card.name}</span>
                <span className="text-2xl font-extrabold text-white mt-1 block">{card.value}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Services Queue Manager */}
      <div className="mb-10">
        <h2 className="text-lg font-bold text-white mb-6 flex items-center space-x-2">
          <Radio className="w-5 h-5 text-brand-primary" />
          <span>Active Service Desks</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map(s => (
            <div key={s._id} className="glass-card rounded-2xl border border-white/5 p-6 flex flex-col justify-between">
              {/* Header */}
              <div className="flex justify-between items-start mb-4 pb-3 border-b border-white/5">
                <div>
                  <h3 className="font-bold text-white text-base">{s.name}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{s.counterCount} active counter(s)</p>
                </div>
                <div className="bg-white/5 px-2.5 py-1 border border-white/10 rounded-lg text-xs font-semibold text-gray-400">
                  {(s.waitingQueue || []).length} waiting
                </div>
              </div>

              {/* Serving details */}
              <div className="bg-brand-bgDark/45 rounded-xl border border-white/5 p-4 flex items-center justify-between mb-6">
                <div>
                  <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider block">Serving Now</span>
                  <span className="text-lg font-bold text-white font-mono mt-0.5 block">
                    {s.currentlyServing && typeof s.currentlyServing === 'object' ? s.currentlyServing.tokenNumber : 'None'}
                  </span>
                </div>
                {s.currentlyServing && typeof s.currentlyServing === 'object' && (
                  <Button
                    onClick={() => handleComplete(s.currentlyServing.appointmentId)}
                    variant="outline"
                    size="sm"
                    className="flex items-center space-x-1"
                  >
                    <Check className="w-3.5 h-3.5 text-brand-accent" />
                    <span>Complete</span>
                  </Button>
                )}
              </div>

              {/* Call Next Button */}
              <Button
                onClick={() => handleCallNext(s._id, s.name)}
                loading={actionLoading[s._id]}
                disabled={!(s.waitingQueue && s.waitingQueue.length > 0)}
                variant={(s.waitingQueue && s.waitingQueue.length > 0) ? 'primary' : 'outline'}
                className="w-full py-3 flex items-center justify-center space-x-1.5"
              >
                <Play className="w-4 h-4" />
                <span>Call Next Token</span>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
