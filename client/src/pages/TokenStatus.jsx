import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import { useNotifications } from '../hooks/useNotifications';
import api from '../services/api';
import TokenCard from '../components/features/TokenCard';
import Spinner from '../components/ui/Spinner';
import Button from '../components/ui/Button';
import { Clock, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export const TokenStatus = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const socket = useSocket();
  const { checkPositionAlert } = useNotifications();

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDetails = async () => {
    try {
      const response = await api.get(`/appointments/me`);
      if (response.data.success) {
        const found = response.data.data.find(a => a._id === id);
        if (found) {
          setAppointment(found);
        } else {
          setError('Ticket not found');
        }
      }
    } catch (err) {
      setError('Failed to fetch ticket status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  // Handle live room updates
  useEffect(() => {
    if (!socket || !appointment) return;

    socket.emit('join:service', { serviceId: appointment.serviceId._id });

    const handleQueueUpdate = (data) => {
      if (data.serviceId === appointment.serviceId._id) {
        api.get(`/appointments/me`).then(response => {
          if (response.data.success) {
            const found = response.data.data.find(a => a._id === id);
            if (found) {
              setAppointment(found);
              checkPositionAlert(found.queuePosition, found.tokenNumber);
            }
          }
        });
      }
    };

    socket.on('queue:update', handleQueueUpdate);

    return () => {
      socket.emit('leave:service', { serviceId: appointment.serviceId._id });
      socket.off('queue:update', handleQueueUpdate);
    };
  }, [socket, appointment?._id, appointment?.serviceId?._id, id]);

  const handleCancel = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this ticket?')) return;
    try {
      const response = await api.post(`/appointments/${appointmentId}/cancel`);
      if (response.data.success) {
        toast.success('Ticket cancelled successfully');
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel appointment');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[75vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !appointment) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-4">
        <p className="text-brand-danger mb-4 font-bold">{error || 'Ticket not found.'}</p>
        <Button onClick={() => navigate('/dashboard')} variant="outline">
          Go back
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <button
        onClick={() => navigate('/dashboard')}
        className="flex items-center space-x-1.5 text-xs text-gray-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Dashboard</span>
      </button>

      <h2 className="text-xl font-bold text-white mb-6 flex items-center space-x-2">
        <Clock className="w-5 h-5 text-brand-primary" />
        <span>Live Queue Progress</span>
      </h2>

      <TokenCard appointment={appointment} onCancel={handleCancel} />
    </div>
  );
};

export default TokenStatus;
