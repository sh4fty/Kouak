import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import UsersList from './UsersList';
import axios from 'axios';

// Configuration API
// Configuration axios gérée globalement dans AuthContext

const ChatContainer = styled.div`
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  width: 100%;
  max-width: 1200px;
  height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const ChatBody = styled.div`
  display: flex;
  flex: 1;
  min-height: 0;
`;

const MainChatArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
`;

const LoadingContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  color: #666;
  font-size: 18px;
`;

const Chat = () => {
  const { user } = useAuth();
  const { connected, messages, setMessages } = useSocket();
  const [loading, setLoading] = useState(true);

  // Charger l'historique des messages au montage du composant
  useEffect(() => {
    const loadMessages = async () => {
      try {
        const response = await axios.get('/api/messages?limit=50');
        if (response.data.success) {
          setMessages(response.data.messages);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des messages:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadMessages();
    }
  }, [user, setMessages]);

  if (loading) {
    return (
      <ChatContainer>
        <LoadingContainer>
          Chargement du chat...
        </LoadingContainer>
      </ChatContainer>
    );
  }

  return (
    <ChatContainer>
      <ChatHeader />
      <ChatBody>
        <MainChatArea>
          <MessageList messages={messages} currentUser={user} />
          <MessageInput disabled={!connected} />
        </MainChatArea>
        <UsersList />
      </ChatBody>
    </ChatContainer>
  );
};

export default Chat;
