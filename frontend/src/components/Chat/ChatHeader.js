import React from 'react';
import styled from 'styled-components';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';

const Header = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-radius: 20px 20px 0 0;
`;

const LeftSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
`;

const Title = styled.h1`
  font-size: 24px;
  font-weight: 600;
  margin: 0;
`;

const Status = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  opacity: 0.9;
`;

const StatusIndicator = styled.div`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: ${props => props.connected ? '#4ade80' : '#f87171'};
`;

const RightSection = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
`;

const UserInfo = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
`;

const Username = styled.span`
  font-weight: 500;
  font-size: 16px;
`;

const UserEmail = styled.span`
  font-size: 12px;
  opacity: 0.8;
`;

const LogoutButton = styled.button`
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: translateY(-1px);
  }
`;

const ChatHeader = () => {
  const { user, logout } = useAuth();
  const { connected } = useSocket();

  const handleLogout = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      await logout();
    }
  };

  return (
    <Header>
      <LeftSection>
        <Title>Kouak Chat</Title>
        <Status>
          <StatusIndicator connected={connected} />
          {connected ? 'Connecté' : 'Déconnecté'}
        </Status>
      </LeftSection>
      
      <RightSection>
        <UserInfo>
          <Username>{user?.username}</Username>
          <UserEmail>{user?.email}</UserEmail>
        </UserInfo>
        <LogoutButton onClick={handleLogout}>
          Déconnexion
        </LogoutButton>
      </RightSection>
    </Header>
  );
};

export default ChatHeader;
