import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Radio, Users, Play, Check, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';

export const QueueControl = () => {
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [queueStatus, setQueueStatus] = useState({
    currentlyServing: null,
    waitingQueue: []
  });
  const [loadingServices, setLoadingServices] = useState(true);
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchServices = async () => {
    try {
      const response = await api.get('/services');
      if (response.data.success) {
        setServices(response.data.data);
        if (response.data.data.length > 0) {
          setSelectedService(response.data.data[0]);
        }
      }
    } catch (err) {
      toast.error('Failed to load services');
    } finally {
      setLoadingServices(false);
    }
  };

  const fetchQueue = async () => {
    if (!selectedService) return;
    try {
      setLoadingQueue(true);
      const response = await api.get(`/queue/status/${selectedService._id}`);
      if (response.data.success) {
        setQueueStatus(response.data.data);
      }
    } catch (err) {
      toast.error('Failed to fetch service queue');
    } finally {
      setLoadingQueue(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    fetchQueue();
  }, [selectedService]);

  const handleCallNext = async () => {
    if (!selectedService) return;
    try {
      setSubmitting(true);
      const response = await api.post('/queue/next', { serviceId: selectedService._id });
      if (response.data.success) {
        if (response.data.data) {
          toast.success(`Token ${response.data.data.tokenNumber} is called next!`);
        } else {
          toast.success('No waiting customers left in this department.');
        }
        fetchQueue();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to call next token');
    } finally {
      setSubmitting(false);
    }
  };

  const handleComplete = async (appointmentId) => {
    try {
      setSubmitting(true);
      const response = await api.post(`/queue/complete/${appointmentId}`);
      if (response.data.success) {
        toast.success('Service session completed successfully');
        fetchQueue();
      }
    } catch (err) {
      toast.error('Failed to complete session');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingServices) {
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
        <h1 className="text-3xl font-extrabold text-white">Queue Control Desk</h1>
        <p className="text-gray-400 mt-1">Manage active lines and call tokens in real-time.</p>
      </div>

      {/* Service Picker Row */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-white/5 pb-4">
        {services.map(s => (
          <button
            key={s._id}
            onClick={() => setSelectedService(s)}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-200 border ${
              selectedService?._id === s._id
                ? 'bg-brand-primary border-brand-primary text-white shadow-lg'
                : 'bg-transparent border-white/5 text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      {/* Grid: Counter Status vs Waiting Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Card: Counter Status Display */}
        <div className="lg:col-span-1 flex flex-col space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <Radio className="w-5 h-5 text-brand-primary" />
            <span>Counter Display</span>
          </h2>

          <div className="glass-card rounded-3xl border border-white/10 p-6 flex flex-col justify-between text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/5 rounded-full blur-xl pointer-events-none" />

            <div className="mb-4">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Service Category</span>
              <h3 className="text-base font-bold text-white mt-1">{selectedService?.name}</h3>
            </div>

            <div className="py-8 my-4 border-y border-white/5 flex flex-col items-center">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block mb-1">Serving Token</span>
              {loadingQueue ? (
                <Spinner size="md" className="py-2" />
              ) : queueStatus.currentlyServing ? (
                <h1 className="text-5xl font-mono font-extrabold text-brand-accent tracking-widest animate-pulse">
                  {queueStatus.currentlyServing.tokenNumber}
                </h1>
              ) : (
                <span className="text-xl font-bold text-gray-500 py-3">No Active Token</span>
              )}
              {queueStatus.currentlyServing && (
                <span className="text-xs text-gray-400 mt-2">
                  Customer: {queueStatus.currentlyServing.userName}
                </span>
              )}
            </div>

            {/* Button Actions */}
            <div className="space-y-3">
              {queueStatus.currentlyServing && (
                <Button
                  onClick={() => handleComplete(queueStatus.currentlyServing.appointmentId)}
                  disabled={submitting}
                  variant="accent"
                  className="w-full py-3.5 flex items-center justify-center space-x-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Mark Session Complete</span>
                </Button>
              )}
              <Button
                onClick={handleCallNext}
                disabled={submitting || queueStatus.waitingQueue.length === 0}
                variant="primary"
                className="w-full py-3.5 flex items-center justify-center space-x-1.5"
              >
                <Play className="w-4 h-4" />
                <span>Call Next Token</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Right Card: Waiting Queue List */}
        <div className="lg:col-span-2 flex flex-col space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <Users className="w-5 h-5 text-brand-secondary" />
            <span>Waiting Line ({queueStatus.waitingQueue.length})</span>
          </h2>

          {loadingQueue ? (
            <div className="glass-card rounded-3xl p-16 flex items-center justify-center">
              <Spinner size="md" />
            </div>
          ) : queueStatus.waitingQueue.length > 0 ? (
            <div className="glass-card border border-white/5 rounded-3xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/5 text-xs font-semibold text-gray-400 border-b border-white/5">
                      <th className="p-4 pl-6">Position</th>
                      <th className="p-4">Token Number</th>
                      <th className="p-4">Customer Name</th>
                      <th className="p-4">Time Slot</th>
                      <th className="p-4 pr-6 text-right">Est. Wait</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm text-brand-textDark">
                    {queueStatus.waitingQueue.map((appt) => (
                      <tr key={appt.appointmentId} className="hover:bg-white/3 transition-colors">
                        <td className="p-4 pl-6">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-white/5 border border-white/10 text-xs font-bold text-gray-300">
                            {appt.queuePosition}
                          </span>
                        </td>
                        <td className="p-4 font-extrabold text-brand-primary font-mono">{appt.tokenNumber}</td>
                        <td className="p-4 font-semibold text-white">{appt.userName}</td>
                        <td className="p-4 font-mono text-xs">{appt.timeSlot}</td>
                        <td className="p-4 pr-6 text-right text-gray-400 font-medium">
                          {appt.estimatedWaitTime} mins
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="glass-card border border-white/5 rounded-3xl p-16 text-center flex flex-col items-center justify-center h-[280px]">
              <div className="p-4 bg-white/5 border border-white/10 rounded-full mb-4 text-gray-600">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-1">Queue is Empty</h3>
              <p className="text-sm text-gray-400 max-w-xs">
                No customers are currently waiting for this service.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QueueControl;
