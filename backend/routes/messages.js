const express = require('express');
const { body, validationResult, query } = require('express-validator');
const { Message, User } = require('../models');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(authenticateToken);

// Route pour récupérer les messages avec pagination
router.get('/', [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Le numéro de page doit être un entier positif'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('La limite doit être entre 1 et 100')
], async (req, res) => {
  try {
    // Vérifier les erreurs de validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Paramètres de requête invalides',
        errors: errors.array()
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;

    // Récupérer les messages avec les informations de l'utilisateur
    const { count, rows: messages } = await Message.findAndCountAll({
      include: [{
        model: User,
        as: 'User',
        attributes: ['id', 'username']
      }],
      order: [['createdAt', 'DESC']],
      limit,
      offset
    });

    // Reformater les messages pour une réponse plus propre
    const formattedMessages = messages.map(message => ({
      id: message.id,
      content: message.content,
      createdAt: message.createdAt,
      updatedAt: message.updatedAt,
      user: {
        id: message.User.id,
        username: message.User.username
      }
    }));

    res.json({
      success: true,
      messages: formattedMessages.reverse(), // Inverser pour avoir les plus anciens en premier
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        totalMessages: count,
        hasNext: page < Math.ceil(count / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des messages:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

// Route pour envoyer un nouveau message (optionnelle, principalement via Socket.io)
router.post('/', [
  body('content')
    .trim()
    .isLength({ min: 1, max: 100000 })
    .withMessage('Le message doit contenir entre 1 et 100000 caractères')
], async (req, res) => {
  try {
    // Vérifier les erreurs de validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données de validation invalides',
        errors: errors.array()
      });
    }

    const { content } = req.body;

    // Créer le message
    const message = await Message.create({
      content,
      userId: req.user.id
    });

    // Récupérer le message avec les informations de l'utilisateur
    const messageWithUser = await Message.findByPk(message.id, {
      include: [{
        model: User,
        as: 'User',
        attributes: ['id', 'username']
      }]
    });

    res.status(201).json({
      success: true,
      message: 'Message envoyé avec succès',
      data: {
        id: messageWithUser.id,
        content: messageWithUser.content,
        createdAt: messageWithUser.createdAt,
        user: {
          id: messageWithUser.User.id,
          username: messageWithUser.User.username
        }
      }
    });

  } catch (error) {
    console.error('Erreur lors de l\'envoi du message:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

// Route pour supprimer un message (seulement par l'auteur)
router.delete('/:messageId', async (req, res) => {
  try {
    const { messageId } = req.params;

    // Trouver le message
    const message = await Message.findByPk(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message introuvable'
      });
    }

    // Vérifier que l'utilisateur est l'auteur du message
    if (message.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez supprimer que vos propres messages'
      });
    }

    // Supprimer le message
    await message.destroy();

    // Notifier tous les clients via Socket.io
    const io = req.app.get('io');
    if (io) {
      io.emit('message_deleted', { messageId: parseInt(messageId) });
    }

    res.json({
      success: true,
      message: 'Message supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la suppression du message:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

// Route pour modifier un message (seulement par l'auteur)
router.put('/:messageId', [
  body('content')
    .trim()
    .isLength({ min: 1, max: 100000 })
    .withMessage('Le message doit contenir entre 1 et 100000 caractères')
], async (req, res) => {
  try {
    // Vérifier les erreurs de validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données de validation invalides',
        errors: errors.array()
      });
    }

    const { messageId } = req.params;
    const { content } = req.body;

    // Trouver le message
    const message = await Message.findByPk(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message introuvable'
      });
    }

    // Vérifier que l'utilisateur est l'auteur du message
    if (message.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez modifier que vos propres messages'
      });
    }

    // Mettre à jour le message
    await message.update({ content });

    // Récupérer le message mis à jour avec les informations de l'utilisateur
    const updatedMessage = await Message.findByPk(message.id, {
      include: [{
        model: User,
        as: 'User',
        attributes: ['id', 'username']
      }]
    });

    res.json({
      success: true,
      message: 'Message modifié avec succès',
      data: {
        id: updatedMessage.id,
        content: updatedMessage.content,
        createdAt: updatedMessage.createdAt,
        updatedAt: updatedMessage.updatedAt,
        user: {
          id: updatedMessage.User.id,
          username: updatedMessage.User.username
        }
      }
    });

  } catch (error) {
    console.error('Erreur lors de la modification du message:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

module.exports = router;
