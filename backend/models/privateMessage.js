const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PrivateMessage = sequelize.define('PrivateMessage', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 1000]
      }
    },
    senderId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    receiverId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    privateChatId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'private_chats',
        key: 'id'
      }
    },
    readAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    tableName: 'private_messages',
    timestamps: true
  });

  return PrivateMessage;
};
