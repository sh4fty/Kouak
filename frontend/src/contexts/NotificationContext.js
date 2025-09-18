import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSocket } from './SocketContext';
import { useAuth } from './AuthContext';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications doit être utilisé dans un NotificationProvider');
  }
  return context;
};

const NotificationProvider = ({ children }) => {
  const [unreadMessages, setUnreadMessages] = useState(new Map()); // userId -> count
  const [lastNotification, setLastNotification] = useState(null);
  const { socket } = useSocket();
  const { user } = useAuth();

  // Écouter les nouveaux messages privés
  useEffect(() => {
    if (!socket || !user) return;

    const handlePrivateMessage = (message) => {
      // Ne notifier que si ce n'est pas notre propre message
      if (message.user.id !== user.id) {
        const senderId = message.user.id;
        
        // Incrémenter le compteur de messages non lus
        setUnreadMessages(prev => {
          const newMap = new Map(prev);
          const currentCount = newMap.get(senderId) || 0;
          newMap.set(senderId, currentCount + 1);
          return newMap;
        });

        // Sauvegarder la dernière notification
        setLastNotification({
          id: Date.now(),
          sender: message.user,
          content: message.content,
          timestamp: new Date()
        });

        // Son de notification (optionnel)
        playNotificationSound();
      }
    };

    socket.on('private_message', handlePrivateMessage);

    return () => {
      socket.off('private_message', handlePrivateMessage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, user]);

  const playNotificationSound = () => {
    try {
      // Créer un son simple de notification
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
    } catch (error) {
      console.log('Son de notification non disponible');
    }
  };

  const markAsRead = (userId) => {
    setUnreadMessages(prev => {
      const newMap = new Map(prev);
      newMap.delete(userId);
      return newMap;
    });
  };

  const getUnreadCount = (userId) => {
    return unreadMessages.get(userId) || 0;
  };

  const getTotalUnreadCount = () => {
    let total = 0;
    unreadMessages.forEach(count => total += count);
    return total;
  };

  const clearNotification = () => {
    setLastNotification(null);
  };

  const value = {
    unreadMessages,
    lastNotification,
    markAsRead,
    getUnreadCount,
    getTotalUnreadCount,
    clearNotification
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationProvider;
