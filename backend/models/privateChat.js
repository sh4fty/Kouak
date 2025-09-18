const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PrivateChat = sequelize.define('PrivateChat', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    user1Id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    user2Id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    lastMessageAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'private_chats',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['user1Id', 'user2Id']
      }
    ]
  });

  return PrivateChat;
};
