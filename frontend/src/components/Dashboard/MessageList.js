import React, { useRef, useEffect, useState } from 'react';
import styled from 'styled-components';
import { modernTheme } from '../../styles/theme';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  background: ${modernTheme.background.chat};
  
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: ${modernTheme.background.secondary};
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: ${modernTheme.interactive.border};
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: ${modernTheme.text.muted};
  }
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  color: ${modernTheme.text.muted};
  text-align: center;
  gap: 10px;
`;

const EmptyIcon = styled.div`
  font-size: 48px;
  opacity: 0.5;
`;

const EmptyText = styled.p`
  font-size: 18px;
  margin: 0;
  color: ${modernTheme.text.secondary};
`;

const EmptySubtext = styled.p`
  font-size: 14px;
  margin: 0;
  opacity: 0.7;
`;

const MessageContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: ${props => props.isOwn ? 'flex-end' : 'flex-start'};
  margin-bottom: 10px;
`;

const MessageBubble = styled.div`
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 18px;
  word-wrap: break-word;
  position: relative;
  transition: all 0.2s ease;
  
  ${props => props.isOwn ? `
    background: ${modernTheme.gradients.primary};
    color: white;
    border-bottom-right-radius: 6px;
  ` : `
    background: ${modernTheme.background.secondary};
    color: ${modernTheme.text.primary};
    border: 1px solid ${modernTheme.interactive.border};
    border-bottom-left-radius: 6px;
  `}
  
  box-shadow: ${modernTheme.shadows.small};
  
  &:hover .message-actions {
    opacity: 1;
    visibility: visible;
  }
`;

const MessageActions = styled.div`
  position: absolute;
  top: -8px;
  right: ${props => props.isOwn ? '8px' : 'auto'};
  left: ${props => props.isOwn ? 'auto' : '8px'};
  display: flex;
  gap: 4px;
  opacity: 0;
  visibility: hidden;
  transition: all 0.2s ease;
  z-index: 10;
`;

const ActionButton = styled.button`
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 50%;
  background: ${modernTheme.background.primary};
  color: ${modernTheme.text.muted};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  transition: all 0.2s ease;
  box-shadow: ${modernTheme.shadows.small};
  
  &:hover {
    background: ${props => props.delete ? '#ff4757' : modernTheme.interactive.hover};
    color: ${props => props.delete ? 'white' : modernTheme.text.primary};
    transform: scale(1.1);
  }
  
  &:active {
    transform: scale(0.95);
  }
`;

const MessageHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 12px;
  ${props => props.isOwn ? 'justify-content: flex-end;' : ''}
`;

const Username = styled.span`
  font-weight: 600;
  color: ${props => props.isOwn ? 'rgba(255, 255, 255, 0.9)' : modernTheme.primary.purpleLight};
`;

const Timestamp = styled.span`
  color: ${props => props.isOwn ? 'rgba(255, 255, 255, 0.7)' : modernTheme.text.muted};
  font-size: 11px;
`;

const MessageContent = styled.div`
  line-height: 1.4;
  font-size: 14px;
`;

const DateSeparator = styled.div`
  display: flex;
  align-items: center;
  margin: 20px 0 10px 0;
  
  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: ${modernTheme.interactive.border};
  }
  
  span {
    padding: 0 15px;
    font-size: 12px;
    color: ${modernTheme.text.muted};
    background: ${modernTheme.background.chat};
    font-weight: 500;
  }
`;

const Message = ({ message, isOwn, onDelete, chatType, activeChat }) => {
  const [deleting, setDeleting] = useState(false);
  
  // Debug pour les messages privés
  if (chatType === 'private') {
    console.log('🔍 Message privé debug:', {
      messageId: message.id,
      messageType: typeof message.id,
      activeChatId: activeChat?.id,
      activeChatType: typeof activeChat?.id,
      isOwn,
      chatType,
      messageContent: message.content,
      messageUser: message.user
    });
  }
  
  // Debug permanent pour voir si le bouton apparaît
  console.log('🎯 Message render:', {
    id: message.id,
    isOwn,
    chatType,
    content: message.content?.substring(0, 20) + '...',
    onDeleteExists: !!onDelete
  });

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDelete = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce message ?')) {
      return;
    }

    setDeleting(true);
    try {
      let deleteUrl;
      if (chatType === 'general') {
        deleteUrl = `/api/messages/${message.id}`;
        console.log('✅ URL chat général:', deleteUrl);
      } else if (chatType === 'private') {
        if (!activeChat || !activeChat.id) {
          console.error('❌ ERREUR: activeChat ou activeChat.id manquant !', activeChat);
          alert('Erreur: Chat privé non défini');
          return;
        }
        
        // TEST: Essayons d'abord la route de test
        const testUrl = `/api/private-chats/test/${message.id}`;
        console.log('🧪 TEST: Essai route simple:', testUrl);
        
        try {
          const testResponse = await axios.delete(testUrl);
          console.log('🧪 TEST: Réponse route simple:', testResponse.data);
        } catch (testError) {
          console.error('🧪 TEST: Erreur route simple:', testError.response?.data || testError.message);
        }
        
        deleteUrl = `/api/private-chats/${activeChat.id}/messages/${message.id}`;
        console.log('✅ URL chat privé:', deleteUrl);
      } else {
        console.error('❌ ERREUR: chatType inconnu !', chatType);
        alert('Erreur: Type de chat inconnu');
        return;
      }

      console.log('🗑️ Suppression du message:', message.id, 'URL:', deleteUrl);
      console.log('📋 activeChat debug:', activeChat);
      console.log('📋 chatType debug:', chatType);
      
      console.log('📤 Envoi requête DELETE...', deleteUrl);
      const response = await axios.delete(deleteUrl);
      console.log('✅ Réponse serveur:', response.status, response.data);
      
      // Appeler la fonction callback pour supprimer du state local
      if (onDelete) {
        console.log('🔄 Appel callback onDelete avec ID:', message.id, 'Type:', typeof message.id);
        console.log('🔄 Fonction onDelete:', onDelete);
        const result = onDelete(message.id);
        console.log('🔄 Résultat callback:', result);
      } else {
        console.error('❌ Pas de fonction onDelete fournie !');
      }
    } catch (error) {
      console.error('Erreur lors de la suppression du message:', error);
      alert('Erreur lors de la suppression du message');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <MessageContainer isOwn={isOwn}>
      <MessageBubble isOwn={isOwn}>
        {(isOwn || (chatType === 'private' && true)) && (
          <MessageActions className="message-actions" isOwn={isOwn}>
            <ActionButton 
              delete 
              onClick={() => {
                console.log('🗑️ CLIC BOUTON SUPPRIMER !', message.id, chatType);
                console.log('🗑️ isOwn debug:', isOwn, 'forcé pour MP:', chatType === 'private');
                handleDelete();
              }} 
              disabled={deleting}
              title="Supprimer le message"
              style={{ 
                backgroundColor: 'red', 
                opacity: 1, 
                visibility: 'visible',
                border: '2px solid yellow' 
              }}
            >
              {deleting ? '⏳' : '🗑️'}
            </ActionButton>
          </MessageActions>
        )}
        
        {!isOwn && (
          <MessageHeader isOwn={isOwn}>
            <Username isOwn={isOwn}>{message.user?.username || 'Utilisateur inconnu'}</Username>
            <Timestamp isOwn={isOwn}>{formatTime(message.createdAt)}</Timestamp>
          </MessageHeader>
        )}
        
        <MessageContent>{message.content}</MessageContent>
        
        {isOwn && (
          <MessageHeader isOwn={isOwn} style={{ marginBottom: 0, marginTop: 8 }}>
            <Timestamp isOwn={isOwn}>{formatTime(message.createdAt)}</Timestamp>
          </MessageHeader>
        )}
      </MessageBubble>
    </MessageContainer>
  );
};

const MessageList = ({ messages, currentUser, chatType, activeChat, onDeleteMessage }) => {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const formatDate = (date) => {
    const today = new Date();
    const messageDate = new Date(date);
    
    if (messageDate.toDateString() === today.toDateString()) {
      return 'Aujourd\'hui';
    }
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (messageDate.toDateString() === yesterday.toDateString()) {
      return 'Hier';
    }
    
    return messageDate.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: messageDate.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
    });
  };

  const groupMessagesByDate = (messages) => {
    const groups = [];
    let currentDate = null;
    
    messages.forEach((message) => {
      const messageDate = new Date(message.createdAt).toDateString();
      
      if (messageDate !== currentDate) {
        currentDate = messageDate;
        groups.push({
          type: 'date',
          date: message.createdAt
        });
      }
      
      groups.push({
        type: 'message',
        ...message
      });
    });
    
    return groups;
  };

  if (!messages || messages.length === 0) {
    return (
      <MessagesContainer>
        <EmptyState>
          <EmptyIcon>💬</EmptyIcon>
          <EmptyText>
            {chatType === 'private' ? 'Aucun message privé' : 'Aucun message pour le moment'}
          </EmptyText>
          <EmptySubtext>
            {chatType === 'private' 
              ? 'Commencez votre conversation !' 
              : 'Soyez le premier à dire quelque chose !'}
          </EmptySubtext>
        </EmptyState>
      </MessagesContainer>
    );
  }

  const groupedMessages = groupMessagesByDate(messages);

  return (
    <MessagesContainer>
      {groupedMessages.map((item, index) => {
        if (item.type === 'date') {
          return (
            <DateSeparator key={`date-${index}`}>
              <span>{formatDate(item.date)}</span>
            </DateSeparator>
          );
        }
        
        const isOwn = currentUser && item.user && item.user.id === currentUser.id;
        console.log('🔍 Message ownership check:', {
          messageId: item.id,
          currentUserId: currentUser?.id,
          messageUserId: item.user?.id,
          messageUserName: item.user?.username,
          isOwn,
          chatType
        });
        
        return (
          <Message
            key={item.id}
            message={item}
            isOwn={isOwn}
            onDelete={onDeleteMessage}
            chatType={chatType}
            activeChat={activeChat}
          />
        );
      })}
      <div ref={messagesEndRef} />
    </MessagesContainer>
  );
};

export default MessageList;
