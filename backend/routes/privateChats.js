const express = require('express');
const { body, validationResult } = require('express-validator');
const { Op } = require('sequelize');
const { User, PrivateChat, PrivateMessage } = require('../models');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(authenticateToken);

// Obtenir tous les chats privés de l'utilisateur
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;

    const chats = await PrivateChat.findAll({
      where: {
        [Op.or]: [
          { user1Id: userId },
          { user2Id: userId }
        ]
      },
      include: [
        {
          model: User,
          as: 'User1',
          attributes: ['id', 'username', 'isOnline', 'lastSeen']
        },
        {
          model: User,
          as: 'User2',
          attributes: ['id', 'username', 'isOnline', 'lastSeen']
        }
      ],
      order: [['lastMessageAt', 'DESC']]
    });

    // Formater les chats pour inclure l'autre utilisateur
    const formattedChats = chats.map(chat => {
      const otherUser = chat.User1.id === userId ? chat.User2 : chat.User1;
      return {
        id: chat.id,
        otherUser: {
          id: otherUser.id,
          username: otherUser.username,
          isOnline: otherUser.isOnline,
          lastSeen: otherUser.lastSeen
        },
        lastMessageAt: chat.lastMessageAt,
        createdAt: chat.createdAt
      };
    });

    res.json({
      success: true,
      chats: formattedChats
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des chats privés:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

// Créer ou obtenir un chat privé avec un utilisateur
router.post('/start', [
  body('otherUserId')
    .isInt()
    .withMessage('ID utilisateur invalide')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données de validation invalides',
        errors: errors.array()
      });
    }

    const userId = req.user.id;
    const { otherUserId } = req.body;

    // Vérifier que l'utilisateur ne tente pas de créer un chat avec lui-même
    if (userId === otherUserId) {
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez pas créer un chat avec vous-même'
      });
    }

    // Vérifier que l'autre utilisateur existe
    const otherUser = await User.findByPk(otherUserId);
    if (!otherUser) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur introuvable'
      });
    }

    // Vérifier si un chat existe déjà
    let chat = await PrivateChat.findOne({
      where: {
        [Op.or]: [
          { user1Id: userId, user2Id: otherUserId },
          { user1Id: otherUserId, user2Id: userId }
        ]
      },
      include: [
        {
          model: User,
          as: 'User1',
          attributes: ['id', 'username', 'isOnline', 'lastSeen']
        },
        {
          model: User,
          as: 'User2',
          attributes: ['id', 'username', 'isOnline', 'lastSeen']
        }
      ]
    });

    // Créer le chat s'il n'existe pas
    if (!chat) {
      chat = await PrivateChat.create({
        user1Id: Math.min(userId, otherUserId), // Toujours user1Id < user2Id pour éviter les doublons
        user2Id: Math.max(userId, otherUserId)
      });

      // Recharger avec les utilisateurs
      chat = await PrivateChat.findByPk(chat.id, {
        include: [
          {
            model: User,
            as: 'User1',
            attributes: ['id', 'username', 'isOnline', 'lastSeen']
          },
          {
            model: User,
            as: 'User2',
            attributes: ['id', 'username', 'isOnline', 'lastSeen']
          }
        ]
      });
    }

    // Formater la réponse
    const responseChat = {
      id: chat.id,
      otherUser: chat.User1.id === userId ? chat.User2 : chat.User1,
      lastMessageAt: chat.lastMessageAt,
      createdAt: chat.createdAt
    };

    res.json({
      success: true,
      chat: responseChat
    });

  } catch (error) {
    console.error('Erreur lors de la création du chat privé:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

// Obtenir les messages d'un chat privé
router.get('/:chatId/messages', async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user.id;

    // Vérifier que l'utilisateur a accès à ce chat
    const chat = await PrivateChat.findOne({
      where: {
        id: chatId,
        [Op.or]: [
          { user1Id: userId },
          { user2Id: userId }
        ]
      }
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat privé introuvable ou accès non autorisé'
      });
    }

    // Récupérer les messages
    const messages = await PrivateMessage.findAll({
      where: { privateChatId: chatId },
      include: [
        {
          model: User,
          as: 'Sender',
          attributes: ['id', 'username']
        }
      ],
      order: [['createdAt', 'ASC']],
      limit: 50
    });

    // Formater les messages
    const formattedMessages = messages.map(message => ({
      id: message.id,
      content: message.content,
      createdAt: message.createdAt,
      user: {
        id: message.Sender.id,
        username: message.Sender.username
      }
    }));

    res.json({
      success: true,
      messages: formattedMessages
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des messages privés:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

// Envoyer un message privé
router.post('/:chatId/messages', [
  body('content')
    .trim()
    .isLength({ min: 1, max: 100000 })
    .withMessage('Le message doit contenir entre 1 et 100000 caractères')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données de validation invalides',
        errors: errors.array()
      });
    }

    const { chatId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    // Vérifier que l'utilisateur a accès à ce chat
    const chat = await PrivateChat.findOne({
      where: {
        id: chatId,
        [Op.or]: [
          { user1Id: userId },
          { user2Id: userId }
        ]
      }
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat privé introuvable ou accès non autorisé'
      });
    }

    // Déterminer le destinataire
    const receiverId = chat.user1Id === userId ? chat.user2Id : chat.user1Id;

    // Créer le message
    const message = await PrivateMessage.create({
      content,
      senderId: userId,
      receiverId,
      privateChatId: chatId
    });

    // Mettre à jour la date du dernier message du chat
    await chat.update({ lastMessageAt: new Date() });

    // Récupérer le message avec les informations de l'expéditeur
    const messageWithSender = await PrivateMessage.findByPk(message.id, {
      include: [
        {
          model: User,
          as: 'Sender',
          attributes: ['id', 'username']
        }
      ]
    });

    const messageData = {
      id: messageWithSender.id,
      content: messageWithSender.content,
      createdAt: messageWithSender.createdAt,
      user: {
        id: messageWithSender.Sender.id,
        username: messageWithSender.Sender.username
      }
    };

    // Émettre le message privé via Socket.io
    const io = req.app.get('io');
    const userSockets = req.app.get('userSockets');
    
    if (io && userSockets) {
      // Envoyer le message au destinataire
      const receiverSocketId = userSockets.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('private_message', messageData);
      }
      
      // Envoyer le message à l'expéditeur aussi (pour l'affichage temps réel)
      const senderSocketId = userSockets.get(userId);
      if (senderSocketId && senderSocketId !== receiverSocketId) {
        io.to(senderSocketId).emit('private_message', messageData);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Message envoyé avec succès',
      data: messageData
    });

  } catch (error) {
    console.error('Erreur lors de l\'envoi du message privé:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

// TEST: Route simple pour vérifier si les DELETE marchent
router.delete('/test/:messageId', async (req, res) => {
  console.log('🧪 TEST: Route DELETE test appelée !');
  res.json({ success: true, message: 'Test DELETE OK', messageId: req.params.messageId });
});

// Supprimer un message privé
router.delete('/:chatId/messages/:messageId', async (req, res) => {
  console.log('🔥 BACKEND: Route DELETE MP appelée !');
  console.log('📋 Params:', req.params);
  console.log('📋 User:', req.user?.id, req.user?.username);
  
  try {
    const { chatId, messageId } = req.params;
    const userId = req.user.id;

    // Vérifier que l'utilisateur a accès à ce chat
    const chat = await PrivateChat.findOne({
      where: {
        id: chatId,
        [Op.or]: [
          { user1Id: userId },
          { user2Id: userId }
        ]
      }
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat privé introuvable ou accès non autorisé'
      });
    }

    // Trouver le message
    const message = await PrivateMessage.findOne({
      where: {
        id: messageId,
        privateChatId: chatId
      }
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message introuvable'
      });
    }

    // Vérifier que l'utilisateur est l'auteur du message
    if (message.senderId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez supprimer que vos propres messages'
      });
    }

    // Supprimer le message
    await message.destroy();

    // Notifier les participants du chat via Socket.io
    const io = req.app.get('io');
    const userSockets = req.app.get('userSockets');
    
    console.log('🔥 Backend: Suppression message privé, notification Socket.io...');
    console.log('📋 Chat info:', { chatId, messageId, user1Id: chat.user1Id, user2Id: chat.user2Id, userId });
    
    if (io && userSockets) {
      const receiverId = chat.user1Id === userId ? chat.user2Id : chat.user1Id;
      console.log('📡 Receiver ID:', receiverId);
      
      const eventData = {
        messageId: parseInt(messageId),
        chatId: parseInt(chatId)
      };
      
      // Notifier le destinataire
      const receiverSocketId = userSockets.get(receiverId);
      console.log('🔌 Receiver socket ID:', receiverSocketId);
      if (receiverSocketId) {
        console.log('📤 Envoi private_message_deleted au destinataire');
        io.to(receiverSocketId).emit('private_message_deleted', eventData);
      }
      
      // Notifier l'expéditeur aussi
      const senderSocketId = userSockets.get(userId);
      console.log('🔌 Sender socket ID:', senderSocketId);
      if (senderSocketId && senderSocketId !== receiverSocketId) {
        console.log('📤 Envoi private_message_deleted à l\'expéditeur');
        io.to(senderSocketId).emit('private_message_deleted', eventData);
      }
      
      console.log('✅ Notifications Socket.io envoyées');
    } else {
      console.error('❌ io ou userSockets non disponible');
    }

    res.json({
      success: true,
      message: 'Message privé supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la suppression du message privé:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

module.exports = router;
