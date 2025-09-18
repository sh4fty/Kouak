import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { modernTheme } from '../../styles/theme';
import { useSocket } from '../../contexts/SocketContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import axios from 'axios';

const UsersContainer = styled.div`
  width: 280px;
  background: ${modernTheme.background.sidebar};
  border-left: 1px solid ${modernTheme.interactive.border};
  display: flex;
  flex-direction: column;
  
  @media (max-width: 768px) {
    display: none;
  }
`;

const UsersHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid ${modernTheme.interactive.border};
  background: ${modernTheme.background.secondary};
`;

const UsersTitle = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: ${modernTheme.text.primary};
`;

const UsersCount = styled.span`
  font-size: 12px;
  color: ${modernTheme.text.muted};
  font-weight: normal;
`;

const UsersList = styled.div`
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: ${modernTheme.background.primary};
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: ${modernTheme.interactive.border};
    border-radius: 3px;
  }
`;

const UserItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 12px;
  margin-bottom: 8px;
  transition: all 0.3s ease;
  cursor: pointer;
  
  ${props => props.isCurrentUser ? `
    background: ${modernTheme.interactive.selected};
    border: 1px solid ${modernTheme.primary.purple}30;
  ` : `
    &:hover {
      background: ${modernTheme.interactive.hover};
    }
  `}
`;

const UserAvatar = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: ${modernTheme.gradients.accent};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 14px;
  position: relative;
`;

const OnlineIndicator = styled.div`
  position: absolute;
  bottom: -2px;
  right: -2px;
  width: 12px;
  height: 12px;
  background: ${modernTheme.status.online};
  border: 2px solid ${modernTheme.background.sidebar};
  border-radius: 50%;
`;

const UserInfo = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const UserName = styled.div`
  font-weight: 500;
  color: ${modernTheme.text.primary};
  font-size: 14px;
`;

const UserStatus = styled.div`
  font-size: 11px;
  color: ${modernTheme.status.online};
  font-weight: 500;
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: ${modernTheme.text.muted};
  text-align: center;
  gap: 10px;
`;

const EmptyIcon = styled.div`
  font-size: 36px;
  opacity: 0.5;
`;

const EmptyText = styled.p`
  margin: 0;
  font-size: 14px;
  color: ${modernTheme.text.secondary};
`;

const ActionButton = styled.button`
  background: ${modernTheme.primary.orangeLight}15;
  border: 1px solid ${modernTheme.primary.orangeLight};
  color: ${modernTheme.primary.orangeLight};
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 6px rgba(255, 147, 79, 0.15);
  
  &:hover {
    background: ${modernTheme.primary.orangeLight};
    color: white;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(255, 147, 79, 0.3);
  }
  
  &:active {
    transform: translateY(0);
  }
`;

const UsersListComponent = ({ activeChat, setActiveChat }) => {
  const { onlineUsers } = useSocket();
  const { user: currentUser } = useAuth();
  const { markAsRead } = useNotifications();
  const [allOnlineUsers, setAllOnlineUsers] = useState([]);

  const getInitials = (username) => {
    if (!username) return '?';
    return username.slice(0, 2).toUpperCase();
  };

  // Charger les utilisateurs en ligne depuis l'API
  const loadOnlineUsers = async () => {
    try {
      const response = await axios.get('/api/auth/users/online');
      if (response.data.success) {
        setAllOnlineUsers(response.data.users);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des utilisateurs en ligne:', error);
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadOnlineUsers();
      // Recharger toutes les 30 secondes
      const interval = setInterval(loadOnlineUsers, 30000);
      return () => clearInterval(interval);
    }
  }, [currentUser]);

  // Fusionner les utilisateurs Socket.io et API REST
  const combinedUsers = [...onlineUsers];
  allOnlineUsers.forEach(apiUser => {
    if (!combinedUsers.find(u => u.id === apiUser.id)) {
      combinedUsers.push({
        ...apiUser,
        isOnline: true
      });
    }
  });

  const handleStartPrivateChat = async (otherUser) => {
    try {
      const response = await axios.post('/api/private-chats/start', {
        otherUserId: otherUser.id
      });
      
      if (response.data.success) {
        // Marquer les messages comme lus
        markAsRead(otherUser.id);
        
        setActiveChat({
          type: 'private',
          id: response.data.chat.id,
          name: otherUser.username,
          user: otherUser
        });
      }
    } catch (error) {
      console.error('Erreur lors de la création du chat privé:', error);
    }
  };

  const sortedUsers = [...combinedUsers].sort((a, b) => {
    // Mettre l'utilisateur actuel en premier
    if (currentUser && a.id === currentUser.id) return -1;
    if (currentUser && b.id === currentUser.id) return 1;
    
    // Puis trier alphabétiquement
    return a.username.localeCompare(b.username);
  });

  return (
    <UsersContainer>
      <UsersHeader>
        <UsersTitle>
          Utilisateurs connectés{' '}
          <UsersCount>({combinedUsers.length})</UsersCount>
        </UsersTitle>
      </UsersHeader>
      
      <UsersList>
        {sortedUsers.length === 0 ? (
          <EmptyState>
            <EmptyIcon>👥</EmptyIcon>
            <EmptyText>Aucun utilisateur connecté</EmptyText>
          </EmptyState>
        ) : (
          sortedUsers.map((user) => (
            <UserItem
              key={user.id}
              isCurrentUser={currentUser && user.id === currentUser.id}
            >
              <UserAvatar>
                {getInitials(user.username)}
                <OnlineIndicator />
              </UserAvatar>
              <UserInfo>
                <UserName>
                  {user.username}
                  {currentUser && user.id === currentUser.id && ' (Vous)'}
                </UserName>
                <UserStatus>En ligne</UserStatus>
              </UserInfo>
              {currentUser && user.id !== currentUser.id && (
                <ActionButton onClick={() => handleStartPrivateChat(user)}>
                  💬 MP
                </ActionButton>
              )}
            </UserItem>
          ))
        )}
      </UsersList>
    </UsersContainer>
  );
};

export default UsersListComponent;
