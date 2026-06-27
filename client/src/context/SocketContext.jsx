import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    // Connect to server (proxy will reroute /socket.io requests if relative URL is used)
    let socketUrl = import.meta.env.VITE_API_URL || undefined;
    if (socketUrl && socketUrl.endsWith('/api')) {
      socketUrl = socketUrl.slice(0, -4);
    }
    const newSocket = io(socketUrl, {
      withCredentials: true,
      autoConnect: true
    });

    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('⚡ [Socket] Client connected to server:', newSocket.id);
    });

    newSocket.on('disconnect', () => {
      console.log('❌ [Socket] Client disconnected');
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  // Sync room membership when user log state changes
  useEffect(() => {
    if (socket && user && user.id) {
      socket.emit('join:user', user.id);
      console.log(`🚪 [Socket] Requested join private user room for ID: ${user.id}`);
    }
  }, [socket, user]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  return useContext(SocketContext);
};
