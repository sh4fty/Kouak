# 🎓 GUIDE ORAL - KOUAK MESSENGER

## 📋 **ARCHITECTURE GÉNÉRALE**

### 🏗️ **Vue d'ensemble**
```
Frontend (React) ←→ Backend (Node.js) ←→ Base de Données (SQLite)
     ↕                    ↕
Socket.io Client ←→ Socket.io Server
```

---

## 💾 **BASE DE DONNÉES (SQLite + Sequelize)**

### **📚 Qu'est-ce que c'est ?**
- **SQLite** : Base de données légère stockée dans un fichier (`kouak.db`)
- **Sequelize** : ORM (Object-Relational Mapping) qui traduit JavaScript ↔ SQL

### **🗂️ Tables principales :**
1. **Users** : Utilisateurs (id, username, email, password, isOnline)
2. **Messages** : Messages publics du chat groupe
3. **PrivateChats** : Conversations privées entre 2 utilisateurs
4. **PrivateMessages** : Messages privés dans ces conversations

### **🔑 Relations :**
- User **1→N** Messages (un utilisateur → plusieurs messages)
- User **N→M** PrivateChats (plusieurs utilisateurs ↔ plusieurs chats privés)
- PrivateChat **1→N** PrivateMessages

---

## 🔌 **SOCKET.IO (Temps Réel)**

### **📚 Qu'est-ce que c'est ?**
- **WebSocket** amélioré pour communication **bidirectionnelle** temps réel
- Le serveur peut **envoyer** des données aux clients **sans qu'ils demandent**

### **🚀 Dans Kouak :**
```javascript
// Côté serveur (backend)
io.emit('new_message', message);        // Diffuser à tous
io.to(socketId).emit('private_message', msg); // Envoyer à 1 personne

// Côté client (frontend)
socket.on('new_message', (msg) => {     // Recevoir message public
  addToChat(msg);
});
socket.on('private_message', (msg) => { // Recevoir message privé
  showNotification(msg);
});
```

### **📱 Événements utilisés :**
- `connect/disconnect` : Connexion/déconnexion utilisateur
- `send_message` : Envoi message groupe
- `new_message` : Nouveau message groupe reçu
- `private_message` : Nouveau message privé reçu
- `users_online` : Liste utilisateurs connectés mise à jour

---

## 🛡️ **MIDDLEWARE (Sécurité)**

### **📚 Qu'est-ce que c'est ?**
- **Fonctions intermédiaires** qui s'exécutent **avant** les routes principales
- **Vérifient** et **sécurisent** les requêtes

### **🔐 Middleware d'authentification :**
```javascript
const authenticateToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token manquant' });
  
  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Token invalide' });
    req.user = user; // Ajouter l'utilisateur à la requête
    next(); // Continuer vers la route
  });
};
```

### **🎯 Utilisation :**
- **JWT (JSON Web Token)** : Stocke l'identité utilisateur de manière sécurisée
- **Toutes les routes** `/api/messages`, `/api/private-chats` sont **protégées**
- **Socket.io** utilise aussi l'authentification pour les connexions WebSocket

---

## 🖥️ **SERVEUR (Node.js + Express)**

### **📚 Architecture :**
```
server.js (point d'entrée)
├── Routes (API REST)
│   ├── /api/auth (inscription, connexion)
│   ├── /api/messages (messages groupe)
│   └── /api/private-chats (messages privés)
├── Models (Sequelize)
│   ├── User, Message, PrivateChat, PrivateMessage
├── Middleware
│   └── authenticateToken, authenticateSocket
└── Socket.io (temps réel)
```

### **🔄 Flux de données :**
1. **Client** envoie requête HTTP → **Express**
2. **Middleware** vérifie l'authentification
3. **Route** traite la demande → **Base de données**
4. **Réponse** JSON retournée au client
5. **Socket.io** notifie les autres utilisateurs si nécessaire

---

## 🌐 **NGROK (Exposition Réseau)**

### **📚 Qu'est-ce que c'est ?**
- **Tunnel sécurisé** qui expose votre serveur local sur Internet
- Transforme `localhost:3000` → `https://abc123.ngrok.io`

### **🚀 Dans notre cas :**
- **Sans ngrok** : Application accessible seulement sur réseau local (192.168.1.75)
- **Avec ngrok** : Application accessible depuis n'importe où dans le monde
- **Commande** : `ngrok http 3000` pour le frontend

### **💡 Avantages :**
- **Test facile** avec des amis distants
- **Démo** en ligne pour l'oral
- **HTTPS** automatique (sécurisé)

---

## 🔗 **LIEN FRONTEND ↔ BACKEND**

### **📡 Communication REST API :**
```javascript
// Frontend (AuthContext.js)
const API_BASE_URL = window.location.hostname === 'localhost' 
  ? 'http://localhost:5000'        // Développement local
  : 'http://172.27.144.1:5000';    // Réseau

axios.post('/api/auth/login', { email, password });
```

### **⚡ Communication Socket.io :**
```javascript
// Frontend (SocketContext.js)
const socket = io('http://172.27.144.1:5000', {
  auth: { token: jwt_token }
});

// Backend (server.js)
io.on('connection', (socket) => {
  socket.emit('users_online', connectedUsers);
});
```

### **🎯 Auto-détection d'environnement :**
- **localhost** → Backend local
- **IP réseau** → Backend réseau
- **Transparent** pour l'utilisateur

---

## 📊 **MCD (Modèle Conceptuel de Données)**

### **🗺️ Entités et Relations :**

```
┌─────────────┐     1:N     ┌─────────────┐
│    USER     │────────────▶│   MESSAGE   │
│             │             │             │
│ • id (PK)   │             │ • id (PK)   │
│ • username  │             │ • content   │
│ • email     │             │ • userId(FK)│
│ • password  │             │ • createdAt │
│ • isOnline  │             └─────────────┘
│ • lastSeen  │
└─────────────┘
       │
       │ N:M
       ▼
┌─────────────┐     1:N     ┌─────────────────┐
│PRIVATE_CHAT │────────────▶│PRIVATE_MESSAGE  │
│             │             │                 │
│ • id (PK)   │             │ • id (PK)       │
│ • user1Id   │             │ • privateChatId │
│ • user2Id   │             │ • senderId (FK) │
│ • lastMsgAt │             │ • receiverId(FK)│
└─────────────┘             │ • content       │
                            │ • createdAt     │
                            └─────────────────┘
```

### **🔑 Clés :**
- **PK** : Primary Key (Clé primaire)
- **FK** : Foreign Key (Clé étrangère)
- **1:N** : Un vers plusieurs
- **N:M** : Plusieurs vers plusieurs (via table de liaison)

---

## 🎯 **POINTS CLÉS POUR L'ORAL**

### **💪 Forces du projet :**
1. **Architecture moderne** : Séparation frontend/backend
2. **Temps réel** : Socket.io pour chat instantané
3. **Sécurité** : JWT + middleware d'authentification
4. **Scalabilité** : Base relationnelle avec ORM
5. **Accessibilité réseau** : Multi-IP automatique

### **🔧 Technologies maîtrisées :**
- **Frontend** : React, Context API, Styled-components
- **Backend** : Node.js, Express, Socket.io
- **Base** : SQLite, Sequelize ORM
- **Sécurité** : JWT, bcrypt, CORS
- **Temps réel** : WebSocket, bidirectionnel

### **🚀 Fonctionnalités démontrables :**
- **Chat groupe** temps réel multi-utilisateurs
- **Messages privés** avec notifications
- **Authentification** sécurisée
- **Interface moderne** responsive
- **Accès réseau** pour démonstration live

---

## 🎓 **BONNE CHANCE POUR VOTRE ORAL ! 🎊**
