import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { useSocket } from '../context/SocketContext';

export const useNotifications = () => {
  const socket = useSocket();

  // Request browser push notification permissions
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const sendBrowserNotification = (title, body) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, { body });
      } catch (err) {
        console.error('Error sending native notification:', err);
      }
    }
  };

  useEffect(() => {
    if (!socket) return;

    // Listen to personal token calls
    socket.on('token:called', (data) => {
      const message = `🔔 Your token ${data.tokenNumber} is being called! Please proceed to the service counter.`;
      toast.success(message, {
        duration: 8000,
        position: 'top-center',
        style: {
          background: '#1A1A2E',
          color: '#E2E8F0',
          border: '1px solid rgba(99, 102, 241, 0.3)'
        }
      });
      sendBrowserNotification('QueueLess - Token Called!', message);
    });

    socket.on('token:serving', (data) => {
      const message = `🚀 Serving Started: You are now being served for Token: ${data.tokenNumber}.`;
      toast.success(message, {
        duration: 8000,
        position: 'top-center',
        style: {
          background: '#1A1A2E',
          color: '#10B981',
          border: '1px solid rgba(16, 185, 129, 0.3)'
        }
      });
      sendBrowserNotification('QueueLess - Active Session', message);
    });

    return () => {
      socket.off('token:called');
      socket.off('token:serving');
    };
  }, [socket]);

  /**
   * Triggers warning if the user is 2 positions away from the counter
   * @param {number} position - User's current place in queue
   * @param {string} tokenNumber - User's ticket token
   */
  const checkPositionAlert = (position, tokenNumber) => {
    if (position === 2) {
      const msg = `📢 Heads up! You are next in line (1 person ahead) for Token: ${tokenNumber}. Prepare to proceed to the counter.`;
      toast(msg, {
        icon: '⚠️',
        duration: 6000,
        style: {
          background: '#1A1A2E',
          color: '#F59E0B',
          border: '1px solid rgba(245, 158, 11, 0.3)'
        }
      });
      sendBrowserNotification('QueueLess - Almost Your Turn!', msg);
    }
  };

  return {
    checkPositionAlert
  };
};
export default useNotifications;
