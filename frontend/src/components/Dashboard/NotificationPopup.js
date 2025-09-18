import React, { useEffect, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { modernTheme } from '../../styles/theme';
import { useNotifications } from '../../contexts/NotificationContext';

const slideIn = keyframes`
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
`;

const slideOut = keyframes`
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
`;

const PopupContainer = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  background: ${modernTheme.background.secondary};
  border: 1px solid ${modernTheme.interactive.border};
  border-left: 4px solid ${modernTheme.primary.accent};
  border-radius: 12px;
  padding: 16px;
  min-width: 300px;
  max-width: 400px;
  box-shadow: ${modernTheme.shadows.large};
  z-index: 1000;
  animation: ${props => props.isClosing ? slideOut : slideIn} 0.3s ease-out;
`;

const PopupHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
`;

const Avatar = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: ${modernTheme.gradients.accent};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  color: white;
`;

const PopupInfo = styled.div`
  flex: 1;
`;

const SenderName = styled.div`
  font-weight: 600;
  color: ${modernTheme.text.primary};
  font-size: 14px;
`;

const MessagePreview = styled.div`
  color: ${modernTheme.text.secondary};
  font-size: 13px;
  margin-top: 4px;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: ${modernTheme.text.muted};
  cursor: pointer;
  font-size: 16px;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
  
  &:hover {
    color: ${modernTheme.text.primary};
    background: ${modernTheme.interactive.hover};
  }
`;

const ActionButton = styled.button`
  background: ${modernTheme.background.primary};
  color: ${modernTheme.text.primary};
  border: 2px solid ${modernTheme.interactive.border};
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 8px;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  
  &:hover {
    background: ${modernTheme.background.tertiary};
    border-color: ${modernTheme.primary.orangeLight};
    color: ${modernTheme.primary.orangeLight};
    transform: translateY(-1px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  }
  
  &:active {
    transform: translateY(0);
  }
`;

const NotificationPopup = ({ onNavigate }) => {
  const { lastNotification, clearNotification } = useNotifications();
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (lastNotification) {
      setIsVisible(true);
      setIsClosing(false);
      
      // Auto-fermeture après 5 secondes
      const timer = setTimeout(() => {
        handleClose();
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [lastNotification]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      clearNotification();
    }, 300);
  };

  const handleNavigate = () => {
    if (lastNotification && onNavigate) {
      onNavigate(lastNotification.sender);
    }
    handleClose();
  };

  const getInitials = (username) => {
    if (!username) return '?';
    return username.slice(0, 2).toUpperCase();
  };

  if (!isVisible || !lastNotification) {
    return null;
  }

  return (
    <PopupContainer isClosing={isClosing}>
      <PopupHeader>
        <Avatar>
          {getInitials(lastNotification.sender.username)}
        </Avatar>
        <PopupInfo>
          <SenderName>{lastNotification.sender.username}</SenderName>
          <MessagePreview>{lastNotification.content}</MessagePreview>
        </PopupInfo>
        <CloseButton onClick={handleClose}>×</CloseButton>
      </PopupHeader>
      <ActionButton onClick={handleNavigate}>
        💬 Répondre
      </ActionButton>
    </PopupContainer>
  );
};

export default NotificationPopup;
