import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { modernTheme } from '../../styles/theme';
import { useSocket } from '../../contexts/SocketContext';
import { useAuth } from '../../contexts/AuthContext';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import axios from 'axios';

const ChatContainer = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background: ${modernTheme.background.chat};
  min-height: 0;
`;

const ChatHeader = styled.div`
  padding: 16px 20px;
  border-bottom: 1px solid ${modernTheme.interactive.border};
  background: ${modernTheme.background.secondary};
  display: flex;
  align-items: center;
  gap: 12px;
`;

const ChatIcon = styled.div`
  font-size: 20px;
  color: ${modernTheme.text.muted};
`;

const ChatInfo = styled.div`
  flex: 1;
`;

const ChatName = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: ${modernTheme.text.primary};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ChatDescription = styled.p`
  font-size: 12px;
  color: ${modernTheme.text.muted};
  margin: 4px 0 0 0;
`;

const ChatStatus = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: ${modernTheme.text.muted};
`;

const StatusIndicator = styled.div`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: ${props => props.connected ? modernTheme.status.online : modernTheme.status.offline};
`;

const LoadingContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  color: ${modernTheme.text.muted};
  font-size: 16px;
`;

const ChatArea = ({ activeChat }) => {
  const { user } = useAuth();
  const { connected, messages, setMessages, socket } = useSocket();
  const [privateMessages, setPrivateMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Charger les messages selon le type de chat
  useEffect(() => {
    const loadMessages = async () => {
      if (!user) return;
      
      setLoading(true);
      try {
        if (activeChat.type === 'general') {
          // Charger les messages généraux
          const response = await axios.get('/api/messages?limit=50');
          if (response.data.success) {
            setMessages(response.data.messages);
          }
        } else if (activeChat.type === 'private' && activeChat.id) {
          // Charger les messages privés
          const response = await axios.get(`/api/private-chats/${activeChat.id}/messages`);
          if (response.data.success) {
            setPrivateMessages(response.data.messages);
          }
        }
      } catch (error) {
        console.error('Erreur lors du chargement des messages:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMessages();
  }, [activeChat, user, setMessages]);

  // Écouter les messages privés en temps réel
  useEffect(() => {
    if (!socket || !user) return;

    const handlePrivateMessage = (message) => {
      // Si on est dans le chat privé correspondant, ajouter le message en temps réel
      if (activeChat.type === 'private' && activeChat.user) {
        // Vérifier si le message concerne cette conversation (expéditeur ou destinataire)
        const isFromCurrentChat = message.user.id === activeChat.user.id || message.user.id === user.id;
        const isForCurrentUser = activeChat.user.id === user.id || activeChat.user.id === message.user.id;
        
        if (isFromCurrentChat && isForCurrentUser) {
          setPrivateMessages(prev => {
            // Éviter les doublons
            const exists = prev.find(msg => msg.id === message.id);
            if (exists) return prev;
            return [...prev, message];
          });
        }
      }
    };

    const handleMessageDeleted = (data) => {
      console.log('🔥 Socket: message_deleted reçu:', data);
      // Supprimer le message du chat général
      if (activeChat.type === 'general') {
        console.log('🔄 Socket: Suppression message général ID:', data.messageId);
        const numericId = parseInt(data.messageId);
        setMessages(prev => prev.filter(msg => parseInt(msg.id) !== numericId));
      }
    };

    const handlePrivateMessageDeleted = (data) => {
      console.log('🔥 Socket: private_message_deleted reçu:', data);
      console.log('🔍 ActiveChat debug:', { 
        activeChatId: activeChat.id, 
        activeChatIdType: typeof activeChat.id,
        activeChatType: activeChat.type,
        dataChatId: data.chatId,
        dataChatIdType: typeof data.chatId
      });
      
      // Supprimer le message du chat privé - comparaison plus robuste
      const isPrivateChat = activeChat.type === 'private';
      const isSameChat = String(activeChat.id) === String(data.chatId);
      
      console.log('🔍 Conditions:', { isPrivateChat, isSameChat });
      
      if (isPrivateChat && isSameChat) {
        console.log('🔄 Socket: Suppression message privé ID:', data.messageId, 'Chat ID:', data.chatId);
        const numericId = parseInt(data.messageId);
        setPrivateMessages(prev => {
          const filtered = prev.filter(msg => parseInt(msg.id) !== numericId);
          console.log('📊 Messages avant/après:', prev.length, '→', filtered.length);
          return filtered;
        });
      } else {
        console.log('❌ Conditions non remplies pour suppression');
      }
    };

    socket.on('private_message', handlePrivateMessage);
    socket.on('message_deleted', handleMessageDeleted);
    socket.on('private_message_deleted', handlePrivateMessageDeleted);

    return () => {
      socket.off('private_message', handlePrivateMessage);
      socket.off('message_deleted', handleMessageDeleted);
      socket.off('private_message_deleted', handlePrivateMessageDeleted);
    };
  }, [socket, user, activeChat, setMessages]);

  const getChatIcon = () => {
    if (activeChat.type === 'general') return '#';
    if (activeChat.type === 'private') return '👤';
    return '#';
  };

  const getChatDescription = () => {
    if (activeChat.type === 'general') {
      return 'Chat Groupe - Espace de discussion pour tous les membres';
    }
    if (activeChat.type === 'private') {
      return `Conversation privée avec ${activeChat.name}`;
    }
    return '';
  };

  const getCurrentMessages = () => {
    if (activeChat.type === 'general') {
      return messages;
    }
    if (activeChat.type === 'private') {
      return privateMessages;
    }
    return [];
  };

  // Fonction pour supprimer un message localement
  const handleDeleteMessage = (messageId) => {
    console.log('🎯 handleDeleteMessage appelé avec ID:', messageId, 'Chat type:', activeChat.type);
    console.log('📊 Messages actuels avant suppression:', activeChat.type === 'general' ? messages.length : privateMessages.length);
    
    // Convertir messageId en nombre pour s'assurer de la compatibilité
    const numericMessageId = parseInt(messageId);
    console.log('🔧 ID converti:', messageId, '→', numericMessageId);
    
    if (activeChat.type === 'general') {
      console.log('🔄 Suppression dans messages généraux');
      setMessages(prev => {
        console.log('📋 Messages avant filtrage:', prev.map(m => ({id: m.id, content: m.content?.substring(0, 20)})));
        const filtered = prev.filter(msg => {
          const msgId = parseInt(msg.id);
          const shouldKeep = msgId !== numericMessageId;
          console.log('🔍 Message', msgId, shouldKeep ? 'GARDE' : 'SUPPRIME');
          return shouldKeep;
        });
        console.log('📈 Messages après filtrage:', filtered.map(m => ({id: m.id, content: m.content?.substring(0, 20)})));
        return filtered;
      });
    } else if (activeChat.type === 'private') {
      console.log('🔄 Suppression dans messages privés');
      console.log('📋 privateMessages avant:', privateMessages.map(m => ({id: m.id, content: m.content?.substring(0, 20)})));
      
      setPrivateMessages(prev => {
        console.log('📋 Messages prev dans setter:', prev.map(m => ({id: m.id, content: m.content?.substring(0, 20)})));
        const filtered = prev.filter(msg => {
          const msgId = parseInt(msg.id);
          const shouldKeep = msgId !== numericMessageId;
          console.log('🔍 Message privé', msgId, shouldKeep ? 'GARDE' : 'SUPPRIME');
          return shouldKeep;
        });
        console.log('📈 Messages privés après filtrage:', filtered.map(m => ({id: m.id, content: m.content?.substring(0, 20)})));
        return filtered;
      });
    }
    
    console.log('✅ handleDeleteMessage terminé');
  };

  if (loading) {
    return (
      <ChatContainer>
        <ChatHeader>
          <ChatIcon>{getChatIcon()}</ChatIcon>
          <ChatInfo>
            <ChatName>{activeChat.name}</ChatName>
            <ChatDescription>{getChatDescription()}</ChatDescription>
          </ChatInfo>
          <ChatStatus>
            <StatusIndicator connected={connected} />
            {connected ? 'Connecté' : 'Déconnecté'}
          </ChatStatus>
        </ChatHeader>
        <LoadingContainer>
          Chargement des messages...
        </LoadingContainer>
      </ChatContainer>
    );
  }

  return (
    <ChatContainer>
      <ChatHeader>
        <ChatIcon>{getChatIcon()}</ChatIcon>
        <ChatInfo>
          <ChatName>{activeChat.name}</ChatName>
          <ChatDescription>{getChatDescription()}</ChatDescription>
        </ChatInfo>
        <ChatStatus>
          <StatusIndicator connected={connected} />
          {connected ? 'Connecté' : 'Déconnecté'}
        </ChatStatus>
      </ChatHeader>
      
      <MessageList 
        messages={getCurrentMessages()} 
        currentUser={user}
        chatType={activeChat.type}
        activeChat={activeChat}
        onDeleteMessage={(messageId) => {
          console.log('🎯 MessageList callback triggered with:', messageId);
          handleDeleteMessage(messageId);
          // Force re-render après un délai
          setTimeout(() => {
            console.log('🔄 Force re-render check...');
            console.log('📊 Current messages after delete:', getCurrentMessages().length);
          }, 100);
        }}
      />
      
      <MessageInput 
        disabled={!connected}
        activeChat={activeChat}
        onPrivateMessage={(message) => setPrivateMessages(prev => [...prev, message])}
      />
    </ChatContainer>
  );
};

export default ChatArea;
