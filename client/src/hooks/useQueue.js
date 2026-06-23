import { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';

/**
 * Custom hook to subscribe to a service queue's updates and state.
 * @param {string} serviceId - Mongoose ID of the Service
 */
export const useQueue = (serviceId) => {
  const socket = useSocket();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentlyServing, setCurrentlyServing] = useState(null);
  const [waitingQueue, setWaitingQueue] = useState([]);

  const fetchStatus = async () => {
    if (!serviceId) return;
    try {
      const res = await api.get(`/queue/status/${serviceId}`);
      if (res.data.success) {
        setCurrentlyServing(res.data.data.currentlyServing);
        setWaitingQueue(res.data.data.waitingQueue);
        setError(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch queue status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!serviceId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchStatus();

    if (socket) {
      // Subscribe to service room
      socket.emit('join:service', { serviceId });

      // Listen for cascade updates
      const handleQueueUpdate = (data) => {
        if (data.serviceId === serviceId) {
          fetchStatus();
        }
      };

      socket.on('queue:update', handleQueueUpdate);

      return () => {
        socket.emit('leave:service', { serviceId });
        socket.off('queue:update', handleQueueUpdate);
      };
    }
  }, [socket, serviceId]);

  return {
    currentlyServing,
    waitingQueue,
    loading,
    error,
    refetch: fetchStatus
  };
};
