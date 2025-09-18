import React, { useState } from 'react';
import styled from 'styled-components';
import { modernTheme } from '../../styles/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import Sidebar from './Sidebar';
import ChatArea from './ChatArea';
import UsersList from './UsersList';
import NotificationPopup from './NotificationPopup';
import axios from 'axios';

const DashboardContainer = styled.div`
  height: 100vh;
  width: 100vw;
  background: ${modernTheme.gradients.secondary};
  color: ${modernTheme.text.primary};
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const TopBar = styled.div`
  height: 80px;
  background: ${modernTheme.gradients.primary};
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 30px;
  box-shadow: ${modernTheme.shadows.medium};
  z-index: 100;
`;

const AppTitle = styled.h1`
  color: white;
  font-size: 28px;
  font-weight: 700;
  margin: 0;
  text-shadow: 0 2px 10px rgba(0,0,0,0.3);
`;

const UserSection = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
  color: white;
  font-weight: 500;
`;

const MainContent = styled.div`
  flex: 1;
  display: grid;
  grid-template-columns: 280px 1fr 250px;
  background: ${modernTheme.background.secondary};
  border-radius: 20px 20px 0 0;
  margin-top: -10px;
  overflow: hidden;
  gap: 1px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const Dashboard = () => {
  const { user, logout } = useAuth();
  const { markAsRead } = useNotifications();
  const [activeChat, setActiveChat] = useState({
    type: 'general', // 'general' | 'private'
    id: null,
    name: 'Chat Groupe',
    user: null
  });

  const handleNotificationNavigate = async (sender) => {
    try {
      // Marquer les messages comme lus
      markAsRead(sender.id);
      
      // Créer ou obtenir le chat privé avec l'expéditeur
      const response = await axios.post('/api/private-chats/start', {
        otherUserId: sender.id
      });
      
      if (response.data.success) {
        setActiveChat({
          type: 'private',
          id: response.data.chat.id,
          name: sender.username,
          user: sender
        });
      }
    } catch (error) {
      console.error('Erreur lors de la navigation vers le chat:', error);
    }
  };

  const handleLogout = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      await logout();
    }
  };

  return (
    <DashboardContainer>
      <TopBar>
        <AppTitle>🔥 Kouak Messenger</AppTitle>
        <UserSection>
          <span>Connecté en tant que <strong>{user?.username}</strong></span>
          <button 
            onClick={handleLogout}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: '1px solid rgba(255,255,255,0.3)',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            Déconnexion
          </button>
        </UserSection>
      </TopBar>
      <MainContent>
        <Sidebar 
          activeChat={activeChat}
          setActiveChat={setActiveChat}
        />
        <ChatArea 
          activeChat={activeChat}
        />
        <UsersList 
          activeChat={activeChat}
          setActiveChat={setActiveChat}
        />
      </MainContent>
      <NotificationPopup onNavigate={handleNotificationNavigate} />
    </DashboardContainer>
  );
};

export default Dashboard;
