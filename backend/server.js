const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const { sequelize } = require('./models');
const authRoutes = require('./routes/auth');
const messageRoutes = require('./routes/messages');
const privateChatRoutes = require('./routes/privateChats');
const { authenticateSocket } = require('./middleware/auth');

// Configuration
dotenv.config();
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:3000", "http://192.168.1.75:3000", "http://172.27.144.1:3000"], // Frontend URL
    methods: ["GET", "POST"],
    credentials: true
  }
});

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: ["http://localhost:3000", "http://192.168.1.75:3000", "http://172.27.144.1:3000"],
  credentials: true
}));
app.use(express.json());

// Socket.io pour le chat en temps réel
const connectedUsers = new Map();
const userSockets = new Map(); // userId -> socketId

// Passer les références Socket.io aux routes
app.set('io', io);
app.set('userSockets', userSockets);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/private-chats', privateChatRoutes);

io.use(authenticateSocket);

io.on('connection', async (socket) => {
  console.log(`Utilisateur connecté: ${socket.user.username}`);
  
  // Mettre à jour le statut en ligne en base de données
  try {
    const { User } = require('./models');
    await User.update(
      { 
        isOnline: true, 
        lastSeen: new Date() 
      },
      { 
        where: { id: socket.user.id } 
      }
    );
  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut en ligne:', error);
  }
  
  // Ajouter l'utilisateur aux utilisateurs connectés
  connectedUsers.set(socket.user.id, {
    id: socket.user.id,
    username: socket.user.username,
    socketId: socket.id
  });
  
  // Mapper l'utilisateur à son socket
  userSockets.set(socket.user.id, socket.id);

  // Informer tous les clients de la liste des utilisateurs connectés
  io.emit('users_online', Array.from(connectedUsers.values()));

  // Écouter les nouveaux messages
  socket.on('send_message', async (data) => {
    try {
      const { Message } = require('./models');
      
      // Créer le message en base de données
      const message = await Message.create({
        content: data.content,
        userId: socket.user.id
      });

      // Récupérer le message avec les informations de l'utilisateur
      const messageWithUser = await Message.findByPk(message.id, {
        include: ['User']
      });

      // Diffuser le message à tous les clients connectés
      io.emit('new_message', {
        id: messageWithUser.id,
        content: messageWithUser.content,
        createdAt: messageWithUser.createdAt,
        user: {
          id: messageWithUser.User.id,
          username: messageWithUser.User.username
        }
      });
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error);
      socket.emit('error', { message: 'Erreur lors de l\'envoi du message' });
    }
  });

  // Gérer la déconnexion
  socket.on('disconnect', async () => {
    console.log(`Utilisateur déconnecté: ${socket.user.username}`);
    
    // Supprimer de la mémoire
    connectedUsers.delete(socket.user.id);
    userSockets.delete(socket.user.id);
    
    // Mettre à jour le statut en base de données
    try {
      const { User } = require('./models');
      await User.update(
        { 
          isOnline: false, 
          lastSeen: new Date() 
        },
        { 
          where: { id: socket.user.id } 
        }
      );
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut hors ligne:', error);
    }
    
    // Notifier les autres utilisateurs
    io.emit('users_online', Array.from(connectedUsers.values()));
  });
});

// Synchronisation de la base de données et démarrage du serveur
async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Connexion à la base de données réussie.');
    
    await sequelize.sync({ force: false });
    console.log('Modèles synchronisés avec la base de données.');
    
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`Serveur démarré sur le port ${PORT}`);
      console.log(`Accès local: http://localhost:${PORT}`);
      console.log(`Accès réseau: http://192.168.1.75:${PORT}`);
      console.log(`Accès réseau 2: http://172.27.144.1:${PORT}`);
    });
  } catch (error) {
    console.error('Impossible de démarrer le serveur:', error);
  }
}

startServer();
