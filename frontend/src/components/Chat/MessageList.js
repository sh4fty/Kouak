import React, { useRef, useEffect } from 'react';
import styled from 'styled-components';
import Message from './Message';

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  background: #f8f9fa;
  
  /* Style de la scrollbar */
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.1);
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.3);
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: rgba(0, 0, 0, 0.5);
  }
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  color: #666;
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
`;

const EmptySubtext = styled.p`
  font-size: 14px;
  margin: 0;
  opacity: 0.7;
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
    background: #ddd;
  }
  
  span {
    padding: 0 15px;
    font-size: 12px;
    color: #666;
    background: #f8f9fa;
    font-weight: 500;
  }
`;

const MessageList = ({ messages, currentUser }) => {
  const messagesEndRef = useRef(null);

  // Auto-scroll vers le bas quand de nouveaux messages arrivent
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Fonction pour formater la date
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

  // Fonction pour grouper les messages par date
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
          <EmptyText>Aucun message pour le moment</EmptyText>
          <EmptySubtext>Soyez le premier à dire quelque chose !</EmptySubtext>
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
        
        return (
          <Message
            key={item.id}
            message={item}
            isOwn={currentUser && item.user && item.user.id === currentUser.id}
          />
        );
      })}
      <div ref={messagesEndRef} />
    </MessagesContainer>
  );
};

export default MessageList;
