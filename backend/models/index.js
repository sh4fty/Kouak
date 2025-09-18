const { Sequelize } = require('sequelize');
const path = require('path');

// Configuration de la base de données SQLite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DB_PATH || path.join(__dirname, '..', 'kouak.db'),
  logging: process.env.NODE_ENV === 'development' ? console.log : false
});

// Import des modèles
const User = require('./user')(sequelize);
const Message = require('./message')(sequelize);
const PrivateChat = require('./privateChat')(sequelize);
const PrivateMessage = require('./privateMessage')(sequelize);

// Définition des associations

// Messages publics
User.hasMany(Message, {
  foreignKey: 'userId',
  as: 'messages'
});

Message.belongsTo(User, {
  foreignKey: 'userId',
  as: 'User'
});

// Chats privés
User.hasMany(PrivateChat, {
  foreignKey: 'user1Id',
  as: 'initiatedChats'
});

User.hasMany(PrivateChat, {
  foreignKey: 'user2Id',
  as: 'receivedChats'
});

PrivateChat.belongsTo(User, {
  foreignKey: 'user1Id',
  as: 'User1'
});

PrivateChat.belongsTo(User, {
  foreignKey: 'user2Id',
  as: 'User2'
});

// Messages privés
User.hasMany(PrivateMessage, {
  foreignKey: 'senderId',
  as: 'sentPrivateMessages'
});

User.hasMany(PrivateMessage, {
  foreignKey: 'receiverId',
  as: 'receivedPrivateMessages'
});

PrivateMessage.belongsTo(User, {
  foreignKey: 'senderId',
  as: 'Sender'
});

PrivateMessage.belongsTo(User, {
  foreignKey: 'receiverId',
  as: 'Receiver'
});

PrivateChat.hasMany(PrivateMessage, {
  foreignKey: 'privateChatId',
  as: 'messages'
});

PrivateMessage.belongsTo(PrivateChat, {
  foreignKey: 'privateChatId',
  as: 'PrivateChat'
});

module.exports = {
  sequelize,
  User,
  Message,
  PrivateChat,
  PrivateMessage
};
