import React from 'react';
import styled from 'styled-components';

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
  
  ${props => props.isOwn ? `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border-bottom-right-radius: 6px;
  ` : `
    background: white;
    color: #333;
    border: 1px solid #e1e5e9;
    border-bottom-left-radius: 6px;
  `}
  
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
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
  color: ${props => props.isOwn ? 'rgba(255, 255, 255, 0.9)' : '#667eea'};
`;

const Timestamp = styled.span`
  color: ${props => props.isOwn ? 'rgba(255, 255, 255, 0.7)' : '#999'};
  font-size: 11px;
`;

const MessageContent = styled.div`
  line-height: 1.4;
  font-size: 14px;
`;

const Message = ({ message, isOwn }) => {
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <MessageContainer isOwn={isOwn}>
      <MessageBubble isOwn={isOwn}>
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

export default Message;
