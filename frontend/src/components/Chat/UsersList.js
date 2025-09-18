import React from 'react';
import styled from 'styled-components';
import { useSocket } from '../../contexts/SocketContext';
import { useAuth } from '../../contexts/AuthContext';

const UsersContainer = styled.div`
  width: 280px;
  background: white;
  border-left: 1px solid #e1e5e9;
  border-radius: 0 20px 20px 0;
  display: flex;
  flex-direction: column;
  
  @media (max-width: 768px) {
    display: none;
  }
`;

const UsersHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid #e1e5e9;
  background: #f8f9fa;
`;

const UsersTitle = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
`;

const UsersCount = styled.span`
  font-size: 12px;
  color: #666;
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
    background: rgba(0, 0, 0, 0.1);
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.3);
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
    background: linear-gradient(135deg, #667eea20 0%, #764ba220 100%);
    border: 1px solid #667eea30;
  ` : `
    &:hover {
      background: #f8f9fa;
    }
  `}
`;

const UserAvatar = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
  background: #4ade80;
  border: 2px solid white;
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
  color: #333;
  font-size: 14px;
`;

const UserStatus = styled.div`
  font-size: 11px;
  color: #4ade80;
  font-weight: 500;
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #666;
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
`;

const UsersListComponent = () => {
  const { onlineUsers } = useSocket();
  const { user: currentUser } = useAuth();

  const getInitials = (username) => {
    if (!username) return '?';
    return username.slice(0, 2).toUpperCase();
  };

  const sortedUsers = [...onlineUsers].sort((a, b) => {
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
          <UsersCount>({onlineUsers.length})</UsersCount>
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
            </UserItem>
          ))
        )}
      </UsersList>
    </UsersContainer>
  );
};

export default UsersListComponent;
