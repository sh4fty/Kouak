# 📍 LOCALISATION CODE - KOUAK MESSENGER

## 🎯 OÙ TROUVER CHAQUE CONCEPT DANS LE CODE

### 📋 TABLE DES MATIÈRES

1. [🔐 JWT (JSON Web Token)](#jwt)
2. [🌐 WebSocket & Socket.io](#websocket)
3. [🛡️ CORS (Cross-Origin Resource Sharing)](#cors)
4. [🔒 Middleware & Authentification](#middleware)
5. [🗄️ Base de Données & Modèles](#base-donnees)
6. [⚡ Temps Réel & Événements](#temps-reel)
7. [🎨 Gestion État Frontend](#etat-frontend)
8. [📡 Routes & APIs](#routes-apis)
9. [🔧 Configuration & Environnement](#configuration)
10. [🛠️ Éléments Importants Serveur](#serveur-important)

---

## 🔐 JWT (JSON Web Token) {#jwt}

### **📂 BACKEND - Génération JWT**

#### **📁 `backend/routes/auth.js`** - Lignes 60-85
```javascript
// GÉNÉRATION DU TOKEN JWT LORS DE LA CONNEXION
const token = jwt.sign(
  { 
    userId: user.id, 
    username: user.username 
  },
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
);

// RENVOI DU TOKEN AU CLIENT
res.json({
  success: true,
  message: 'Connexion réussie',
  token,
  user: {
    id: user.id,
    username: user.username,
    email: user.email
  }
});
```

**🎯 INTÉRÊT POUR L'ORAL :**
- **Sécurité** : Évite de stocker les sessions côté serveur
- **Scalabilité** : Token auto-suffisant, pas de base de sessions
- **Expiration** : Sécurité renforcée avec durée de vie limitée (24h)
- **Portabilité** : Même token utilisable pour web/mobile/API

#### **📁 `backend/middleware/auth.js`** - Lignes 1-30
```javascript
// MIDDLEWARE DE VÉRIFICATION JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token d\'accès requis' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Token invalide' });
    }
    req.user = user;
    next();
  });
};
```

**🎯 INTÉRÊT POUR L'ORAL :**
- **Sécurité Centralisée** : Une seule fonction protège toutes les routes
- **Réutilisabilité** : Middleware appliqué partout automatiquement
- **Gestion d'Erreurs** : Codes HTTP standardisés (401, 403)
- **Injection User** : req.user disponible dans toutes les routes protégées

### **📂 FRONTEND - Utilisation JWT**

#### **📁 `frontend/src/contexts/AuthContext.js`** - Lignes 45-70
```javascript
// STOCKAGE ET UTILISATION DU TOKEN
const login = async (credentials) => {
  const response = await axios.post('/api/auth/login', credentials);
  const { token, user } = response.data;
  
  // STOCKAGE LOCAL DU TOKEN
  localStorage.setItem('token', token);
  
  // CONFIGURATION AXIOS POUR TOUTES LES REQUÊTES
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  
  setUser(user);
  setIsAuthenticated(true);
};

// VÉRIFICATION TOKEN AU CHARGEMENT
useEffect(() => {
  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // ... vérification validité
    }
  };
  checkAuth();
}, []);
```

**🎯 INTÉRÊT POUR L'ORAL :**
- **Persistance** : Token sauvé localement, connexion maintenue après F5
- **Automatisation** : Toutes les requêtes axios incluent automatiquement le token
- **UX Optimisée** : Reconnexion transparente au rechargement
- **État Global** : Context partagé dans toute l'application React

---

## 🌐 WEBSOCKET & SOCKET.IO {#websocket}

### **📂 BACKEND - Configuration Socket.io**

#### **📁 `backend/server.js`** - Lignes 10-25
```javascript
// IMPORT ET CONFIGURATION SOCKET.IO
const { Server } = require('socket.io');
const http = require('http');

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:3000",
      "http://192.168.1.75:3000",
      "http://172.27.144.1:3000"
    ],
    methods: ["GET", "POST"]
  }
});
```

**🎯 INTÉRÊT POUR L'ORAL :**
- **Temps Réel** : Communication bidirectionnelle instantanée
- **Multi-Origines** : Support développement local + réseau pour amis
- **Intégration Express** : Même serveur HTTP pour REST + WebSocket
- **CORS Sécurisé** : Seules les origines autorisées peuvent se connecter

#### **📁 `backend/server.js`** - Lignes 48-103
```javascript
// GESTION DES CONNEXIONS SOCKET.IO
io.on('connection', async (socket) => {
  console.log(`Utilisateur connecté: ${socket.user.username}`);
  
  // MISE À JOUR STATUT EN LIGNE
  await User.update({ isOnline: true, lastSeen: new Date() }, 
                   { where: { id: socket.user.id } });
  
  // AJOUT À LA LISTE DES CONNECTÉS
  connectedUsers.set(socket.user.id, {
    id: socket.user.id,
    username: socket.user.username,
    socketId: socket.id
  });
  
  // NOTIFICATION TEMPS RÉEL
  io.emit('users_online', Array.from(connectedUsers.values()));
  
  // GESTION DÉCONNEXION
  socket.on('disconnect', async () => {
    await User.update({ isOnline: false, lastSeen: new Date() }, 
                     { where: { id: socket.user.id } });
    connectedUsers.delete(socket.user.id);
    io.emit('users_online', Array.from(connectedUsers.values()));
  });
});
```

**🎯 INTÉRÊT POUR L'ORAL :**
- **Synchronisation BDD/Mémoire** : Statut en ligne cohérent partout
- **Mapping User↔Socket** : Permet l'envoi ciblé de messages privés
- **Notification Globale** : Tous les clients voient qui est en ligne
- **Cleanup Automatique** : Déconnexion propre libère les ressources

#### **📁 `backend/middleware/socketAuth.js`** - Lignes 1-20
```javascript
// AUTHENTIFICATION SOCKET.IO
const authenticateSocket = (socket, next) => {
  const token = socket.handshake.auth.token;
  
  if (!token) {
    return next(new Error('Authentication error'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = decoded;
    next();
  } catch (error) {
    next(new Error('Authentication error'));
  }
};
```

**🎯 INTÉRÊT POUR L'ORAL :**
- **Sécurité WebSocket** : Seuls les utilisateurs authentifiés peuvent se connecter
- **Même Token JWT** : Cohérence avec l'authentification REST
- **Protection Temps Réel** : Évite les connexions anonymes malveillantes
- **Injection User** : socket.user disponible dans tous les événements

### **📂 FRONTEND - Connexion Socket.io**

#### **📁 `frontend/src/contexts/SocketContext.js`** - Lignes 15-50
```javascript
// CONFIGURATION CONNEXION SOCKET.IO
useEffect(() => {
  if (isAuthenticated && token && user) {
    // DÉTECTION IP DYNAMIQUE
    const hostname = window.location.hostname;
    let backendURL = 'http://localhost:5000';
    
    if (hostname === '192.168.1.75') {
      backendURL = 'http://192.168.1.75:5000';
    } else if (hostname === '172.27.144.1') {
      backendURL = 'http://172.27.144.1:5000';
    }

    // CRÉATION CONNEXION SOCKET
    const newSocket = io(backendURL, {
      auth: { token }
    });

    // ÉCOUTE ÉVÉNEMENTS
    newSocket.on('connect', () => setConnected(true));
    newSocket.on('users_online', setOnlineUsers);
    newSocket.on('new_message', (message) => {
      setMessages(prev => [...prev, message]);
    });

    setSocket(newSocket);
  }
}, [isAuthenticated, token, user]);
```

**🎯 INTÉRÊT POUR L'ORAL :**
- **Adaptabilité Réseau** : Détection automatique IP pour accès multi-devices
- **Auth Intégrée** : Token JWT envoyé dès la connexion WebSocket
- **État Réactif** : Se connecte/déconnecte selon l'état d'auth
- **Gestion Événements** : Écoute centralisée des événements temps réel

---

## 🛡️ CORS (CROSS-ORIGIN RESOURCE SHARING) {#cors}

### **📂 BACKEND - Configuration CORS**

#### **📁 `backend/server.js`** - Lignes 26-40
```javascript
// CONFIGURATION CORS POUR EXPRESS
app.use(cors({
  origin: [
    'http://localhost:3000',        // Développement local
    'http://192.168.1.75:3000',     // Réseau local ami 1
    'http://172.27.144.1:3000'      // Réseau local ami 2
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

**🎯 INTÉRÊT POUR L'ORAL :**
- **Sécurité Navigateur** : Contrôle des origines autorisées à communiquer
- **Développement Multi-Device** : Support local + réseau pour tests amis
- **Credentials Support** : Permet envoi cookies/tokens d'authentification
- **Headers Spécifiques** : Authorization nécessaire pour JWT

#### **📁 `backend/server.js`** - Lignes 15-24 (Socket.io CORS)
```javascript
// CORS SPÉCIFIQUE POUR SOCKET.IO
const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:3000",
      "http://192.168.1.75:3000", 
      "http://172.27.144.1:3000"
    ],
    methods: ["GET", "POST"],
    credentials: true
  }
});
```

### **📂 FRONTEND - Configuration Dynamique**

#### **📁 `frontend/src/contexts/AuthContext.js`** - Lignes 25-35
```javascript
// CONFIGURATION AXIOS BASE URL DYNAMIQUE
const hostname = window.location.hostname;
let API_BASE_URL = 'http://localhost:5000';

if (hostname === '192.168.1.75') {
  API_BASE_URL = 'http://192.168.1.75:5000';
} else if (hostname === '172.27.144.1') {
  API_BASE_URL = 'http://172.27.144.1:5000';
}

axios.defaults.baseURL = API_BASE_URL;
```

---

## 🔒 MIDDLEWARE & AUTHENTIFICATION {#middleware}

### **📂 PIPELINE MIDDLEWARE COMPLET**

#### **📁 `backend/routes/messages.js`** - Ligne 8
```javascript
// TOUTES LES ROUTES PROTÉGÉES PAR AUTHENTIFICATION
router.use(authenticateToken);
```

**🎯 INTÉRÊT POUR L'ORAL :**
- **Sécurité Globale** : Protection automatique de toutes les routes du fichier
- **DRY Principle** : Une ligne protège tout, pas de répétition
- **Maintenance Facile** : Ajouter/retirer la protection en un endroit
- **Cohérence** : Impossible d'oublier de protéger une nouvelle route

#### **📁 `backend/routes/privateChats.js`** - Ligne 10
```javascript
// MIDDLEWARE AUTHENTIFICATION OBLIGATOIRE
router.use(authenticateToken);
```

#### **📁 `backend/routes/messages.js`** - Lignes 85-90
```javascript
// MIDDLEWARE DE VALIDATION EXPRESS-VALIDATOR
router.post('/', [
  body('content')
    .trim()
    .isLength({ min: 1, max: 100000 })
    .withMessage('Le message doit contenir entre 1 et 100000 caractères')
], async (req, res) => {
  // VÉRIFICATION ERREURS VALIDATION
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Données de validation invalides',
      errors: errors.array()
    });
  }
});
```

### **📂 FRONTEND - Protection Routes**

#### **📁 `frontend/src/components/Common/ProtectedRoute.js`** - Lignes 5-20
```javascript
// COMPOSANT DE PROTECTION DES ROUTES
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};
```

---

## 🗄️ BASE DE DONNÉES & MODÈLES {#base-donnees}

### **📂 MODÈLES SEQUELIZE**

#### **📁 `backend/models/user.js`** - Définition utilisateur
```javascript
const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: { isEmail: true }
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  isOnline: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  lastSeen: {
    type: DataTypes.DATE
  }
});
```

#### **📁 `backend/models/privateChat.js`** - Chat privé
```javascript
const PrivateChat = sequelize.define('PrivateChat', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user1Id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'Users', key: 'id' }
  },
  user2Id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'Users', key: 'id' }
  },
  lastMessageAt: {
    type: DataTypes.DATE
  }
});
```

#### **📁 `backend/models/index.js`** - Relations BDD
```javascript
// ASSOCIATIONS ENTRE TABLES
User.hasMany(Message, { foreignKey: 'userId', as: 'Messages' });
User.hasMany(PrivateChat, { foreignKey: 'user1Id', as: 'InitiatedChats' });
User.hasMany(PrivateChat, { foreignKey: 'user2Id', as: 'ParticipatedChats' });

Message.belongsTo(User, { foreignKey: 'userId', as: 'User' });

PrivateChat.belongsTo(User, { foreignKey: 'user1Id', as: 'User1' });
PrivateChat.belongsTo(User, { foreignKey: 'user2Id', as: 'User2' });
PrivateChat.hasMany(PrivateMessage, { foreignKey: 'privateChatId', as: 'Messages' });

PrivateMessage.belongsTo(User, { foreignKey: 'senderId', as: 'Sender' });
PrivateMessage.belongsTo(User, { foreignKey: 'receiverId', as: 'Receiver' });
PrivateMessage.belongsTo(PrivateChat, { foreignKey: 'privateChatId', as: 'Chat' });
```

---

## ⚡ TEMPS RÉEL & ÉVÉNEMENTS {#temps-reel}

### **📂 BACKEND - Émission Événements**

#### **📁 `backend/routes/messages.js`** - Messages publics temps réel
```javascript
// APRÈS SAUVEGARDE MESSAGE PUBLIC
const io = req.app.get('io');
if (io) {
  io.emit('new_message', messageData);  // TOUS LES UTILISATEURS
}
```

#### **📁 `backend/routes/privateChats.js`** - Messages privés temps réel
```javascript
// APRÈS SAUVEGARDE MESSAGE PRIVÉ
const io = req.app.get('io');
const userSockets = req.app.get('userSockets');

if (io && userSockets) {
  // ENVOI AU DESTINATAIRE
  const receiverSocketId = userSockets.get(receiverId);
  if (receiverSocketId) {
    io.to(receiverSocketId).emit('private_message', messageData);
  }
  
  // ENVOI À L'EXPÉDITEUR
  const senderSocketId = userSockets.get(userId);
  if (senderSocketId) {
    io.to(senderSocketId).emit('private_message', messageData);
  }
}
```

### **📂 FRONTEND - Réception Événements**

#### **📁 `frontend/src/contexts/SocketContext.js`** - Messages publics
```javascript
// ÉCOUTE NOUVEAUX MESSAGES PUBLICS
newSocket.on('new_message', (message) => {
  setMessages(prev => [...prev, message]);
});

// ÉCOUTE UTILISATEURS EN LIGNE
newSocket.on('users_online', (users) => {
  setOnlineUsers(users);
});
```

#### **📁 `frontend/src/components/Dashboard/ChatArea.js`** - Messages privés
```javascript
// ÉCOUTE MESSAGES PRIVÉS TEMPS RÉEL
useEffect(() => {
  if (!socket || !user) return;

  const handlePrivateMessage = (message) => {
    if (activeChat.type === 'private' && activeChat.user) {
      const isFromCurrentChat = message.user.id === activeChat.user.id;
      
      if (isFromCurrentChat) {
        setPrivateMessages(prev => {
          const exists = prev.find(msg => msg.id === message.id);
          if (exists) return prev;
          return [...prev, message];
        });
      }
    }
  };

  socket.on('private_message', handlePrivateMessage);
  
  return () => {
    socket.off('private_message', handlePrivateMessage);
  };
}, [socket, user, activeChat]);
```

---

## 🎨 GESTION ÉTAT FRONTEND {#etat-frontend}

### **📂 CONTEXTS REACT**

#### **📁 `frontend/src/contexts/AuthContext.js`** - État authentification
```javascript
// ÉTAT GLOBAL AUTHENTIFICATION
const [user, setUser] = useState(null);
const [isAuthenticated, setIsAuthenticated] = useState(false);
const [loading, setLoading] = useState(true);

// FONCTIONS GLOBALES
const login = async (credentials) => { ... };
const logout = () => { ... };
const checkAuth = async () => { ... };

// PROVIDER POUR TOUTE L'APP
return (
  <AuthContext.Provider value={{
    user, isAuthenticated, loading,
    login, logout, checkAuth
  }}>
    {children}
  </AuthContext.Provider>
);
```

#### **📁 `frontend/src/contexts/SocketContext.js`** - État temps réel
```javascript
// ÉTAT GLOBAL SOCKET.IO
const [socket, setSocket] = useState(null);
const [connected, setConnected] = useState(false);
const [onlineUsers, setOnlineUsers] = useState([]);
const [messages, setMessages] = useState([]);

// FONCTIONS SOCKET
const sendMessage = (content) => { ... };

// PROVIDER SOCKET
return (
  <SocketContext.Provider value={{
    socket, connected, onlineUsers, messages,
    sendMessage, setMessages
  }}>
    {children}
  </SocketContext.Provider>
);
```

#### **📁 `frontend/src/contexts/NotificationContext.js`** - Notifications
```javascript
// ÉTAT NOTIFICATIONS
const [unreadMessages, setUnreadMessages] = useState(new Map());
const [lastNotification, setLastNotification] = useState(null);

// ÉCOUTE MESSAGES PRIVÉS POUR NOTIFICATIONS
useEffect(() => {
  if (!socket) return;

  const handlePrivateMessage = (message) => {
    // INCRÉMENTER COMPTEUR NON LUS
    setUnreadMessages(prev => {
      const newMap = new Map(prev);
      const senderId = message.user.id;
      newMap.set(senderId, (newMap.get(senderId) || 0) + 1);
      return newMap;
    });

    // AFFICHER NOTIFICATION
    setLastNotification(message);
  };

  socket.on('private_message', handlePrivateMessage);
}, [socket]);
```

### **📂 COMPOSANTS AVEC ÉTAT LOCAL**

#### **📁 `frontend/src/components/Dashboard/MessageInput.js`** - État formulaire
```javascript
// ÉTAT LOCAL COMPOSANT
const [message, setMessage] = useState('');
const [sending, setSending] = useState(false);

// GESTION SOUMISSION
const handleSubmit = async (e) => {
  e.preventDefault();
  if (!message.trim() || sending) return;

  setSending(true);
  try {
    if (activeChat.type === 'general') {
      socket.emit('send_message', { content: message.trim() });
    } else if (activeChat.type === 'private') {
      await axios.post(`/api/private-chats/${activeChat.id}/messages`, {
        content: message.trim()
      });
    }
    setMessage(''); // RESET FORMULAIRE
  } finally {
    setSending(false);
  }
};
```

---

## 📡 ROUTES & APIS {#routes-apis}

### **📂 ROUTES AUTHENTIFICATION**

#### **📁 `backend/routes/auth.js`**
```javascript
// INSCRIPTION
POST /api/auth/register
// → Validation email/username/password
// → Hash mot de passe avec bcrypt
// → Sauvegarde utilisateur
// → Génération token JWT

// CONNEXION
POST /api/auth/login
// → Vérification email/password
// → Comparaison hash bcrypt
// → Génération token JWT
// → Renvoi utilisateur + token

// UTILISATEURS EN LIGNE
GET /api/auth/users/online
// → Requête utilisateurs isOnline=true
// → Fusion avec liste Socket.io
```

### **📂 ROUTES MESSAGES PUBLICS**

#### **📁 `backend/routes/messages.js`**
```javascript
// RÉCUPÉRATION MESSAGES
GET /api/messages
// → Pagination (page, limit)
// → Include utilisateur (JOIN)
// → Ordre chronologique

// ENVOI MESSAGE
POST /api/messages
// → Validation contenu
// → Sauvegarde BDD
// → Émission Socket.io à tous

// SUPPRESSION MESSAGE
DELETE /api/messages/:messageId
// → Vérification propriétaire
// → Suppression BDD
// → Notification Socket.io suppression
```

### **📂 ROUTES MESSAGES PRIVÉS**

#### **📁 `backend/routes/privateChats.js`**
```javascript
// LISTE CHATS PRIVÉS
GET /api/private-chats
// → Chats où user1Id OR user2Id = userId
// → Include autres utilisateurs
// → Ordre par dernier message

// DÉMARRER CHAT
POST /api/private-chats/start
// → Vérification utilisateur existe
// → Création chat si inexistant
// → Renvoi chat existant ou nouveau

// MESSAGES D'UN CHAT
GET /api/private-chats/:chatId/messages
// → Vérification accès chat
// → Messages du chat avec expéditeurs
// → Ordre chronologique

// ENVOYER MESSAGE PRIVÉ
POST /api/private-chats/:chatId/messages
// → Validation accès + contenu
// → Sauvegarde message
// → Mise à jour lastMessageAt
// → Émission Socket.io ciblée

// SUPPRIMER MESSAGE PRIVÉ
DELETE /api/private-chats/:chatId/messages/:messageId
// → Vérification propriétaire
// → Suppression BDD
// → Notification Socket.io aux 2 participants
```

---

## 🔧 CONFIGURATION & ENVIRONNEMENT {#configuration}

### **📂 VARIABLES D'ENVIRONNEMENT**

#### **📁 `backend/.env`**
```bash
# SERVEUR
PORT=5000
NODE_ENV=development

# BASE DE DONNÉES
DB_PATH=./kouak.db

# SÉCURITÉ
JWT_SECRET=your_super_secret_key_here_change_in_production

# CORS (optionnel)
FRONTEND_URL=http://localhost:3000
```

#### **📁 `backend/server.js`** - Chargement config
```javascript
// CHARGEMENT VARIABLES ENVIRONNEMENT
require('dotenv').config();

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

// CONFIGURATION BASE DONNÉES
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DB_PATH || './kouak.db',
  logging: process.env.NODE_ENV === 'development' ? console.log : false
});
```

### **📂 FRONTEND - Configuration**

#### **📁 `frontend/package.json`** - Scripts npm
```json
{
  "scripts": {
    "start": "react-scripts start",
    "start:network": "set HOST=192.168.1.75 && react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test"
  }
}
```

#### **📁 `frontend/src/contexts/AuthContext.js`** - Config dynamique
```javascript
// DÉTECTION ENVIRONNEMENT
const hostname = window.location.hostname;
let API_BASE_URL = 'http://localhost:5000';

if (hostname === '192.168.1.75') {
  API_BASE_URL = 'http://192.168.1.75:5000';
} else if (hostname === '172.27.144.1') {
  API_BASE_URL = 'http://172.27.144.1:5000';
}

console.log('🔗 API Base URL:', API_BASE_URL);
axios.defaults.baseURL = API_BASE_URL;
```

---

## 🛠️ ÉLÉMENTS IMPORTANTS SERVEUR {#serveur-important}

### **📂 POINT D'ENTRÉE PRINCIPAL**

#### **📁 `backend/server.js`** - Structure complète

```javascript
// ========== IMPORTS ==========
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const http = require('http');
require('dotenv').config();

// ========== CONFIGURATION APP ==========
const app = express();
const server = http.createServer(app);
const io = new Server(server, { /* config CORS */ });

// ========== MIDDLEWARE GLOBAUX ==========
app.use(cors({ /* config origins */ }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ========== STOCKAGE UTILISATEURS EN LIGNE ==========
const connectedUsers = new Map(); // userId -> userInfo
const userSockets = new Map();    // userId -> socketId

// ========== PARTAGE IO AVEC ROUTES ==========
app.set('io', io);
app.set('userSockets', userSockets);

// ========== ROUTES API ==========
app.use('/api/auth', authRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/private-chats', privateChatRoutes);

// ========== SOCKET.IO ==========
io.use(authenticateSocket);       // Auth middleware
io.on('connection', handleConnection);  // Gestion connexions

// ========== DÉMARRAGE SERVEUR ==========
async function startServer() {
  await sequelize.authenticate();  // Test BDD
  await sequelize.sync();          // Sync modèles
  
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
    console.log(`Accès local: http://localhost:${PORT}`);
    console.log(`Accès réseau: http://192.168.1.75:${PORT}`);
  });
}

startServer();
```

### **📂 GESTION DES ERREURS**

#### **📁 Partout dans les routes** - Pattern try-catch
```javascript
// PATTERN STANDARD GESTION ERREURS
try {
  // ... logique métier
  res.json({ success: true, data: result });
} catch (error) {
  console.error('Erreur route:', error);
  res.status(500).json({ 
    success: false, 
    message: 'Erreur interne du serveur' 
  });
}
```

### **📂 SÉCURITÉ SERVEUR**

#### **📁 `backend/server.js`** - Binding sécurisé
```javascript
// ÉCOUTE SUR TOUTES LES INTERFACES RÉSEAU
server.listen(PORT, '0.0.0.0', () => {
  // Permet l'accès depuis le réseau local
  // Nécessaire pour que les amis puissent se connecter
});
```

#### **📁 Toutes les routes protégées** - Authentification
```javascript
// PROTECTION SYSTÉMATIQUE
router.use(authenticateToken);  // Toutes les routes = auth obligatoire

// VÉRIFICATION DROITS SPÉCIFIQUES
if (message.userId !== req.user.id) {
  return res.status(403).json({ message: 'Accès refusé' });
}
```

---

## 🎯 SYNTHÈSE LOCALISATION

### **📂 ORGANISATION GÉNÉRALE**

```
kouak/
├── backend/
│   ├── middleware/
│   │   ├── auth.js           → JWT verification
│   │   └── socketAuth.js     → Socket.io auth
│   ├── models/
│   │   ├── index.js          → Relations BDD
│   │   ├── user.js           → Modèle utilisateur
│   │   ├── message.js        → Messages publics
│   │   ├── privateChat.js    → Chats privés
│   │   └── privateMessage.js → Messages privés
│   ├── routes/
│   │   ├── auth.js           → Inscription/connexion
│   │   ├── messages.js       → Messages publics
│   │   └── privateChats.js   → Messages privés
│   ├── server.js             → Point d'entrée principal
│   └── .env                  → Variables d'environnement
└── frontend/
    ├── src/
    │   ├── contexts/
    │   │   ├── AuthContext.js     → État authentification
    │   │   ├── SocketContext.js   → État Socket.io
    │   │   └── NotificationContext.js → Notifications
    │   ├── components/
    │   │   ├── Auth/
    │   │   │   ├── Login.js       → Formulaire connexion
    │   │   │   └── Register.js    → Formulaire inscription
    │   │   ├── Common/
    │   │   │   └── ProtectedRoute.js → Protection routes
    │   │   └── Dashboard/
    │   │       ├── Dashboard.js   → Layout principal
    │   │       ├── Sidebar.js     → Navigation chats
    │   │       ├── ChatArea.js    → Zone messages
    │   │       ├── MessageList.js → Affichage messages
    │   │       ├── MessageInput.js → Saisie messages
    │   │       └── UsersList.js   → Utilisateurs en ligne
    │   └── styles/
    │       └── theme.js           → Thème couleurs
    └── package.json               → Config React
```

---

**🎯 Ce guide vous permet de localiser précisément chaque concept technique dans votre code source ! Parfait pour répondre aux questions "Où avez-vous implémenté..." durant votre oral ! 📍✨**
