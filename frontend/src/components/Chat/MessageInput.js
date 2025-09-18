import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import { useSocket } from '../../contexts/SocketContext';

const InputContainer = styled.div`
  padding: 20px;
  background: white;
  border-top: 1px solid #e1e5e9;
  border-radius: 0 0 0 20px;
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
  border: 2px solid #e1e5e9;
  border-radius: 22px;
  font-size: 14px;
  font-family: inherit;
  resize: none;
  outline: none;
  transition: all 0.3s ease;
  
  &:focus {
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
  
  &::placeholder {
    color: #999;
  }
  
  &:disabled {
    background: #f5f5f5;
    color: #999;
    cursor: not-allowed;
  }
`;

const SendButton = styled.button`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
    box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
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
  color: ${props => props.isNearLimit ? '#f87171' : '#999'};
`;

const StatusText = styled.div`
  font-size: 12px;
  color: #666;
  margin-top: 8px;
  text-align: center;
`;

const MessageInput = ({ disabled }) => {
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
      sendMessage(message.trim());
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

  return (
    <InputContainer>
      <InputForm onSubmit={handleSubmit}>
        <TextAreaContainer>
          <MessageTextArea
            ref={textAreaRef}
            value={message}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            placeholder={
              !connected 
                ? "Connexion en cours..." 
                : "Tapez votre message... (Entrée pour envoyer, Shift+Entrée pour une nouvelle ligne)"
            }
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
