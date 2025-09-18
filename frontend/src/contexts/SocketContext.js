import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket doit être utilisé dans un SocketProvider');
  }
  return context;
};

const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const { user, token, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && token && user) {
      // Déterminer l'URL du serveur backend
      const backendURL = window.location.hostname === 'localhost' 
        ? 'http://localhost:5000' 
        : window.location.hostname === '192.168.1.75'
        ? 'http://192.168.1.75:5000'
        : 'http://172.27.144.1:5000';
      
      // Créer la connexion socket avec authentification
      const newSocket = io(backendURL, {
        auth: {
          token: token
        },
        autoConnect: true
      });

      // Événements de connexion
      newSocket.on('connect', () => {
        console.log('Connecté au serveur Socket.io');
        setConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('Déconnecté du serveur Socket.io');
        setConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Erreur de connexion Socket.io:', error);
        setConnected(false);
      });

      // Événements de chat
      newSocket.on('new_message', (message) => {
        setMessages(prevMessages => [...prevMessages, message]);
      });

      newSocket.on('users_online', (users) => {
        setOnlineUsers(users);
      });

      newSocket.on('error', (error) => {
        console.error('Erreur Socket.io:', error);
      });

      setSocket(newSocket);

      // Nettoyage lors de la déconnexion
      return () => {
        newSocket.close();
      };
    } else {
      // Si pas authentifié, fermer la connexion existante
      if (socket) {
        socket.close();
        setSocket(null);
        setConnected(false);
        setOnlineUsers([]);
        setMessages([]);
      }
    }
  }, [isAuthenticated, token, user]);

  // Gérer la fermeture de l'onglet/navigateur
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (socket && connected) {
        // Déconnexion propre
        socket.disconnect();
      }
    };

    // Événement avant fermeture de l'onglet
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    // Événement de visibilité (onglet caché/affiché)
    const handleVisibilityChange = () => {
      if (document.hidden && socket && connected) {
        // L'onglet est caché, mais on garde la connexion
        // (l'utilisateur peut revenir)
      } else if (!document.hidden && socket && !connected) {
        // L'onglet redevient visible, reconnecter si nécessaire
        socket.connect();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [socket, connected]);

  const sendMessage = (content) => {
    if (socket && connected && content.trim()) {
      socket.emit('send_message', { content: content.trim() });
    }
  };

  const value = {
    socket,
    connected,
    onlineUsers,
    messages,
    sendMessage,
    setMessages
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export default SocketProvider;
