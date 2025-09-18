import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { modernTheme } from '../../styles/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { useSocket } from '../../contexts/SocketContext';
import axios from 'axios';

const SidebarContainer = styled.div`
  background: ${modernTheme.background.tertiary};
  border-radius: 15px 0 0 0;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  border-right: 2px solid ${modernTheme.interactive.border};
`;

const ServerHeader = styled.div`
  padding: 16px;
  border-bottom: 1px solid ${modernTheme.interactive.border};
  background: ${modernTheme.background.secondary};
`;

const ServerName = styled.h2`
  font-size: 16px;
  font-weight: 600;
  color: ${modernTheme.text.primary};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ServerIcon = styled.div`
  width: 32px;
  height: 32px;
  background: ${modernTheme.gradients.primary};
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: white;
`;

const ChannelsSection = styled.div`
  flex: 1;
  padding: 16px 0;
  overflow-y: auto;
`;

const SectionTitle = styled.div`
  padding: 8px 16px;
  font-size: 12px;
  font-weight: 600;
  color: ${modernTheme.text.muted};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
`;

const SectionBadge = styled.div`
  background: ${modernTheme.primary.accent};
  color: white;
  border-radius: 8px;
  min-width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: bold;
  padding: 0 4px;
  margin-left: 8px;
`;

const ChannelList = styled.div`
  padding: 0 8px;
`;

const ChannelItem = styled.div`
  padding: 8px 12px;
  margin: 2px 0;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 8px;
  
  ${props => props.active ? `
    background: ${modernTheme.interactive.selected};
    color: ${modernTheme.text.primary};
  ` : `
    color: ${modernTheme.text.secondary};
    &:hover {
      background: ${modernTheme.interactive.hover};
      color: ${modernTheme.text.primary};
    }
  `}
`;

const ChannelIcon = styled.span`
  color: ${modernTheme.primary.orange};
  margin-right: 8px;
  font-weight: bold;
  font-size: 16px;
  background: ${modernTheme.primary.orange}20;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ChannelName = styled.span`
  font-size: 14px;
  font-weight: 500;
`;

const DirectMessageItem = styled(ChannelItem)`
  position: relative;
`;

const NotificationBadge = styled.div`
  position: absolute;
  top: 8px;
  right: 8px;
  background: ${modernTheme.primary.accent};
  color: white;
  border-radius: 10px;
  min-width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: bold;
  padding: 0 6px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  
  ${props => props.count > 99 ? 'font-size: 9px;' : ''}
`;

const UserAvatar = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: ${modernTheme.gradients.accent};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: bold;
  color: white;
  position: relative;
`;

const OnlineIndicator = styled.div`
  position: absolute;
  bottom: -2px;
  right: -2px;
  width: 8px;
  height: 8px;
  background: ${modernTheme.status.online};
  border: 2px solid ${modernTheme.background.sidebar};
  border-radius: 50%;
`;

const UserSection = styled.div`
  padding: 16px;
  border-top: 1px solid ${modernTheme.interactive.border};
  background: ${modernTheme.background.secondary};
`;

const CurrentUser = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const CurrentUserAvatar = styled(UserAvatar)`
  width: 32px;
  height: 32px;
  font-size: 12px;
`;

const CurrentUserInfo = styled.div`
  flex: 1;
`;

const CurrentUserName = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${modernTheme.text.primary};
`;

const CurrentUserStatus = styled.div`
  font-size: 12px;
  color: ${modernTheme.text.muted};
`;

const UserActions = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button`
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  color: ${modernTheme.text.muted};
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${modernTheme.interactive.hover};
    color: ${modernTheme.text.primary};
  }
`;

const Sidebar = ({ activeChat, setActiveChat }) => {
  const { user, logout } = useAuth();
  const { getUnreadCount, getTotalUnreadCount, markAsRead } = useNotifications();
  const { socket } = useSocket();
  const [privateChats, setPrivateChats] = useState([]);

  const getInitials = (username) => {
    if (!username) return '?';
    return username.slice(0, 2).toUpperCase();
  };

  // Charger les chats privés
  const loadPrivateChats = async () => {
    try {
      const response = await axios.get('/api/private-chats');
      if (response.data.success) {
        setPrivateChats(response.data.chats);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des chats privés:', error);
    }
  };

  useEffect(() => {
    if (user) {
      loadPrivateChats();
    }
  }, [user]);

  // Recharger les chats quand un nouveau message privé arrive
  useEffect(() => {
    if (!socket || !user) return;

    const handlePrivateMessage = () => {
      // Recharger la liste des chats privés
      loadPrivateChats();
    };

    socket.on('private_message', handlePrivateMessage);

    return () => {
      socket.off('private_message', handlePrivateMessage);
    };
  }, [socket, user]);

  const handleChannelClick = (type, data = {}) => {
    setActiveChat({
      type,
      id: data.id || null,
      name: data.name || 'Chat Général',
      user: data.user || null
    });
    
    // Marquer les messages comme lus si c'est un chat privé
    if (type === 'private' && data.user) {
      markAsRead(data.user.id);
    }
  };

  const handleLogout = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      await logout();
    }
  };

  return (
    <SidebarContainer>
      <ServerHeader>
        <ServerName>
          <ServerIcon>K</ServerIcon>
          Kouak Chat
        </ServerName>
      </ServerHeader>

      <ChannelsSection>
        <SectionTitle>
          Canaux
        </SectionTitle>
        <ChannelList>
          <ChannelItem 
            active={activeChat.type === 'general'}
            onClick={() => handleChannelClick('general')}
          >
            <ChannelIcon>💬</ChannelIcon>
            <ChannelName>Chat Groupe</ChannelName>
          </ChannelItem>
        </ChannelList>

        <SectionTitle>
          Messages Privés
          {getTotalUnreadCount() > 0 && (
            <SectionBadge>{getTotalUnreadCount()}</SectionBadge>
          )}
        </SectionTitle>
        <ChannelList>
          {privateChats.map((chat) => (
            <DirectMessageItem
              key={chat.id}
              active={activeChat.type === 'private' && activeChat.id === chat.id}
              onClick={() => {
                console.log('🎯 Clic chat privé:', { chatId: chat.id, chatIdType: typeof chat.id, otherUser: chat.otherUser });
                handleChannelClick('private', {
                  id: chat.id,
                  name: chat.otherUser.username,
                  user: chat.otherUser
                });
              }}
            >
              <UserAvatar>
                {getInitials(chat.otherUser.username)}
                {chat.otherUser.isOnline && <OnlineIndicator />}
              </UserAvatar>
              <ChannelName>{chat.otherUser.username}</ChannelName>
              {getUnreadCount(chat.otherUser.id) > 0 && (
                <NotificationBadge count={getUnreadCount(chat.otherUser.id)}>
                  {getUnreadCount(chat.otherUser.id) > 99 ? '99+' : getUnreadCount(chat.otherUser.id)}
                </NotificationBadge>
              )}
            </DirectMessageItem>
          ))}
        </ChannelList>
      </ChannelsSection>

      <UserSection>
        <CurrentUser>
          <CurrentUserAvatar>
            {getInitials(user?.username)}
          </CurrentUserAvatar>
          <CurrentUserInfo>
            <CurrentUserName>{user?.username}</CurrentUserName>
            <CurrentUserStatus>En ligne</CurrentUserStatus>
          </CurrentUserInfo>
          <UserActions>
            <ActionButton title="Paramètres">
              ⚙️
            </ActionButton>
            <ActionButton onClick={handleLogout} title="Déconnexion">
              🚪
            </ActionButton>
          </UserActions>
        </CurrentUser>
      </UserSection>
    </SidebarContainer>
  );
};

export default Sidebar;
