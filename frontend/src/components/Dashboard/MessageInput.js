import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import { modernTheme } from '../../styles/theme';
import { useSocket } from '../../contexts/SocketContext';
import axios from 'axios';

const InputContainer = styled.div`
  padding: 20px;
  background: ${modernTheme.background.secondary};
  border-top: 1px solid ${modernTheme.interactive.border};
`;

const InputForm = styled.form`
  display: flex;
  gap: 12px;
  align-items: flex-end;
`;

const TextAreaContainer = styled.div`
  flex: 1;
  position: relative;
`;

const MessageTextArea = styled.textarea`
  width: 100%;
  min-height: 44px;
  max-height: 120px;
  padding: 12px 16px;
  border: 2px solid ${modernTheme.interactive.border};
  border-radius: 22px;
  font-size: 14px;
  font-family: inherit;
  resize: none;
  outline: none;
  transition: all 0.3s ease;
  background: ${modernTheme.background.tertiary};
  color: ${modernTheme.text.primary};
  
  &:focus {
    border-color: ${modernTheme.primary.purple};
    box-shadow: 0 0 0 3px ${modernTheme.primary.purple}20;
  }
  
  &::placeholder {
    color: ${modernTheme.text.muted};
  }
  
  &:disabled {
    background: ${modernTheme.background.primary};
    color: ${modernTheme.text.muted};
    cursor: not-allowed;
  }
`;

const SendButton = styled.button`
  background: ${modernTheme.gradients.primary};
  color: white;
  border: none;
  border-radius: 50%;
  width: 44px;
  height: 44px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  font-size: 18px;
  
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: ${modernTheme.shadows.medium};
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const CharCounter = styled.div`
  position: absolute;
  bottom: -20px;
  right: 12px;
  font-size: 11px;
  color: ${props => props.isNearLimit ? modernTheme.status.dnd : modernTheme.text.muted};
`;

const StatusText = styled.div`
  font-size: 12px;
  color: ${modernTheme.text.muted};
  margin-top: 8px;
  text-align: center;
`;

const MessageInput = ({ disabled, activeChat, onPrivateMessage }) => {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const textAreaRef = useRef(null);
  const { sendMessage, connected } = useSocket();

  const MAX_LENGTH = 100000;

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!message.trim() || sending || !connected) return;
    
    setSending(true);
    
    try {
      if (activeChat.type === 'general') {
        // Message dans le chat groupe via Socket.io
        sendMessage(message.trim());
      } else if (activeChat.type === 'private') {
        // Message privé via API
        const response = await axios.post(`/api/private-chats/${activeChat.id}/messages`, {
          content: message.trim()
        });
        
        if (response.data.success && onPrivateMessage) {
          onPrivateMessage(response.data.data);
        }
      }
      
      setMessage('');
      
      // Réajuster la hauteur du textarea et remettre le focus
      if (textAreaRef.current) {
        textAreaRef.current.style.height = 'auto';
        // Focus automatique pour continuer à écrire
        setTimeout(() => {
          textAreaRef.current.focus();
        }, 100);
      }
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleChange = (e) => {
    const value = e.target.value;
    if (value.length <= MAX_LENGTH) {
      setMessage(value);
      
      // Auto-resize du textarea
      e.target.style.height = 'auto';
      e.target.style.height = e.target.scrollHeight + 'px';
    }
  };

  const isDisabled = disabled || !connected || sending;
  const canSend = message.trim().length > 0 && !isDisabled;

  const getPlaceholder = () => {
    if (!connected) return "Connexion en cours...";
    if (activeChat.type === 'private') return `Message à ${activeChat.name}...`;
    return "Tapez votre message... (Entrée pour envoyer, Shift+Entrée pour une nouvelle ligne)";
  };

  return (
    <InputContainer>
      <InputForm onSubmit={handleSubmit}>
        <TextAreaContainer>
          <MessageTextArea
            ref={textAreaRef}
            value={message}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            placeholder={getPlaceholder()}
            disabled={isDisabled}
            maxLength={MAX_LENGTH}
          />
          {message.length > 0 && (
            <CharCounter isNearLimit={message.length > MAX_LENGTH * 0.9}>
              {message.length}/{MAX_LENGTH}
            </CharCounter>
          )}
        </TextAreaContainer>
        
        <SendButton
          type="submit"
          disabled={!canSend}
          title="Envoyer le message"
        >
          {sending ? '⏳' : '📤'}
        </SendButton>
      </InputForm>
      
      {!connected && (
        <StatusText>
          ⚠️ Connexion interrompue. Tentative de reconnexion...
        </StatusText>
      )}
    </InputContainer>
  );
};

export default MessageInput;
