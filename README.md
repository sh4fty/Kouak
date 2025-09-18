# Kouak - Application de Chat en Temps Réel

Une application de chat moderne développée avec React, Node.js, Express, Sequelize et Socket.io.

## 🚀 Fonctionnalités

- **Authentification sécurisée** avec JWT
- **Chat en temps réel** avec Socket.io
- **Interface utilisateur moderne** et responsive
- **Gestion des utilisateurs connectés**
- **Historique des messages** avec pagination
- **Sécurité renforcée** avec middleware d'authentification

## 🛠️ Technologies Utilisées

### Backend
- Node.js avec Express
- Sequelize ORM (Base de données SQLite)
- Socket.io pour le temps réel
- JWT pour l'authentification
- bcryptjs pour le hachage des mots de passe
- express-validator pour la validation

### Frontend
- React 18
- React Router DOM
- Styled Components
- Socket.io Client
- Axios pour les requêtes HTTP

## 📁 Structure du Projet

```
kouak/
├── backend/                 # Serveur Node.js
│   ├── models/             # Modèles Sequelize
│   │   ├── index.js        # Configuration DB
│   │   ├── user.js         # Modèle Utilisateur
│   │   └── message.js      # Modèle Message
│   ├── routes/             # Routes API
│   │   ├── auth.js         # Authentification
│   │   └── messages.js     # Messages
│   ├── middleware/         # Middlewares
│   │   └── auth.js         # Authentification JWT
│   ├── server.js           # Point d'entrée
│   └── package.json
├── frontend/               # Application React
│   ├── src/
│   │   ├── components/     # Composants React
│   │   ├── contexts/       # Contextes (Auth, Socket)
│   │   ├── App.js          # Composant principal
│   │   └── index.js        # Point d'entrée
│   └── package.json
└── README.md
```

## 🔧 Installation et Configuration

### Prérequis
- Node.js (version 16 ou plus récente)
- npm ou yarn

### 1. Cloner le projet
```bash
git clone <votre-repo>
cd kouak
```

### 2. Installation du Backend
```bash
cd backend
npm install
```

### 3. Configuration de l'environnement
Créez un fichier `.env` dans le dossier `backend` :
```env
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production
DB_PATH=./kouak.db
NODE_ENV=development
```

### 4. Installation du Frontend
```bash
cd ../frontend
npm install
```

## 🚀 Démarrage de l'Application

### Démarrer le Backend
```bash
cd backend
npm run dev
```
Le serveur démarrera sur http://localhost:5000

### Démarrer le Frontend
```bash
cd frontend
npm start
```
L'application démarrera sur http://localhost:3000

## 📊 Modèle Conceptuel de Données (MCD)

L'application utilise deux entités principales :

### Utilisateur (User)
- id (Clé primaire)
- username (Unique)
- email (Unique)
- password_hash
- isOnline
- lastSeen
- createdAt
- updatedAt

### Message
- id (Clé primaire)
- content
- userId (Clé étrangère vers User)
- createdAt
- updatedAt

**Relation :** Un utilisateur peut envoyer plusieurs messages (1:N)

## 🔐 Sécurité

### Authentification
- Hachage des mots de passe avec bcryptjs
- Tokens JWT sécurisés avec expiration
- Middleware de vérification pour toutes les routes protégées
- Validation des données d'entrée avec express-validator

### Communication
- CORS configuré pour le frontend
- Authentification Socket.io avec JWT
- Validation côté serveur pour tous les messages

## 🎯 Utilisation

1. **Inscription** : Créez un compte avec username, email et mot de passe
2. **Connexion** : Connectez-vous avec votre email et mot de passe
3. **Chat** : Envoyez des messages en temps réel
4. **Utilisateurs en ligne** : Voyez qui est connecté
5. **Déconnexion** : Déconnectez-vous en toute sécurité

## 🌟 Fonctionnalités Avancées

- **Auto-scroll** vers les nouveaux messages
- **Indicateurs de statut** de connexion
- **Gestion d'erreurs** complète
- **Interface responsive** pour mobile et desktop
- **Limite de caractères** pour les messages
- **Séparateurs de dates** dans les conversations
- **Interface moderne** avec animations et transitions

## 🔧 Scripts Disponibles

### Backend
- `npm start` : Démarrer en production
- `npm run dev` : Démarrer en mode développement avec nodemon

### Frontend
- `npm start` : Démarrer en mode développement
- `npm run build` : Construire pour la production
- `npm test` : Lancer les tests

## 🐛 Résolution de Problèmes

### Problèmes Courants

1. **Erreur de connexion Socket.io**
   - Vérifiez que le backend fonctionne sur le port 5000
   - Vérifiez les paramètres CORS

2. **Erreur d'authentification**
   - Vérifiez que le JWT_SECRET est défini
   - Videz le localStorage du navigateur

3. **Base de données**
   - La base SQLite sera créée automatiquement
   - Vérifiez les permissions du dossier

## 📱 Responsive Design

L'application s'adapte automatiquement :
- **Desktop** : Interface complète avec sidebar des utilisateurs
- **Mobile** : Interface optimisée, sidebar masquée sur petit écran

## 🔮 Améliorations Futures

- Salles de chat multiples
- Partage de fichiers
- Emojis et réactions
- Notifications push
- Mode sombre
- Recherche dans l'historique
- Modération et administration

## 👥 Contribution

1. Fork le projet
2. Créez une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commitez vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push sur la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

---

**Développé avec ❤️ pour le projet Kouak**
