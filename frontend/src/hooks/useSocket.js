import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { isDemoMode } from '../services/demoService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const SOCKET_URL = API_URL.replace('/api', '');

export const useSocket = () => {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (isDemoMode) return undefined;
    const newSocket = io(SOCKET_URL, {
      auth: { token: localStorage.getItem('token') },
      transports: ['websocket', 'polling'],
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  return socket;
};
