# 🚀 Guide de Démarrage - Kouak Chat

## 📋 **Prérequis**
- Node.js installé (version 16+)
- Connexion internet pour l'installation des dépendances
- Deux machines sur le même réseau WiFi pour tester le multi-utilisateurs

---

## ⚡ **Démarrage Rapide (Méthode 1)**

### 1. Ouvrir le Terminal
```bash
cd C:\Users\brand\kouak
```

### 2. Lancer l'Application
```bash
npm run dev
```

### 3. Attendre le Démarrage
- ✅ Backend se lance en premier (port 5000)
- ✅ Frontend se lance ensuite (port 3000)
- ✅ Le navigateur s'ouvre automatiquement

---

## 🛠️ **Démarrage Manuel (Méthode 2)**

### Terminal 1 - Backend :
```bash
cd backend
npm run dev
```
*Attendre : "Serveur démarré sur le port 5000"*

### Terminal 2 - Frontend :
```bash
cd frontend
npm start
```
*Attendre : "Compiled successfully!"*

---

## 🌐 **Adresses d'Accès**

### **👤 Vous (local) :**
```
http://localhost:3000
```

### **👥 Vos Amis (réseau WiFi) :**
```
http://192.168.1.75:3000
```

---

## 🧪 **Test Multi-Utilisateurs**

### **Étape 1 - Vous :**
1. Ouvrez http://localhost:3000
2. Cliquez sur "Rejoindre Kouak" (inscription)
3. Créez votre compte (ex: username: "Alice")
4. Connectez-vous et accédez au chat

### **Étape 2 - Votre Ami :**
1. Partagez l'adresse : `http://192.168.1.75:3000`
2. Il clique sur "Rejoindre Kouak"
3. Il crée son compte (ex: username: "Bob")
4. Il se connecte et accède au chat

### **Étape 3 - Chat en Temps Réel :**
- ✅ Écrivez des messages, ils apparaissent instantanément
- ✅ Voyez la liste des utilisateurs connectés
- ✅ Historique des messages en temps réel

---

## 🔧 **Dépannage**

### **Problème : Serveur ne démarre pas**
```bash
# Vérifier que les dépendances sont installées
cd backend && npm install
cd ../frontend && npm install
```

### **Problème : Page ne s'ouvre pas**
- Attendre 30-60 secondes que React compile
- Ouvrir manuellement : http://localhost:3000

### **Problème : "Déconnecté" (point rouge)**
- Vérifier que le backend fonctionne (port 5000)
- Recharger la page (F5)

### **Problème : Ami ne peut pas accéder**
- Vérifier que vous êtes sur le même réseau WiFi
- Essayer l'adresse : http://192.168.1.75:3000
- Vérifier le pare-feu Windows

---

## 📱 **Fonctionnalités Disponibles**

### **✅ Authentification :**
- Inscription avec username, email, mot de passe
- Connexion sécurisée avec JWT
- Déconnexion propre

### **✅ Chat en Temps Réel :**
- Messages instantanés via Socket.io
- Affichage chronologique
- Nom d'utilisateur et horodatage

### **✅ Interface Moderne :**
- Design responsive (PC, mobile, tablette)
- Liste des utilisateurs connectés
- Indicateurs de statut de connexion

### **✅ Sécurité :**
- Tokens JWT sécurisés
- Validation côté serveur
- Routes protégées

---

## 🗂️ **Structure du Projet**

```
kouak/
├── backend/                 # Serveur Node.js
│   ├── models/             # Base de données (User, Message)
│   ├── routes/             # API (auth, messages)
│   ├── middleware/         # Sécurité JWT
│   └── server.js           # Point d'entrée
├── frontend/               # Application React
│   ├── src/components/     # Composants UI
│   ├── src/contexts/       # Gestion d'état
│   └── public/            # Fichiers statiques
├── package.json           # Scripts globaux
└── start-kouak.bat        # Script de démarrage Windows
```

---

## 🎯 **Scripts Disponibles**

### **Racine du projet :**
- `npm run dev` - Lancer les deux serveurs
- `npm run install-all` - Installer toutes les dépendances

### **Backend :**
- `npm start` - Production
- `npm run dev` - Développement avec auto-restart

### **Frontend :**
- `npm start` - Serveur de développement
- `npm run build` - Build de production

---

## 🚨 **Variables d'Environnement (.env)**

Le fichier `backend/.env` est créé automatiquement avec :
```env
PORT=5000
JWT_SECRET=kouak_super_secret_jwt_key_2024_change_in_production
DB_PATH=./kouak.db
NODE_ENV=development
```

---

## 💡 **Conseils d'Utilisation**

### **Pour Développer :**
- Utilisez `npm run dev` pour le hot-reload
- Backend redémarre automatiquement (nodemon)
- Frontend recompile automatiquement

### **Pour Tester :**
- Ouvrez plusieurs onglets pour simuler plusieurs utilisateurs
- Testez sur différents appareils (PC, mobile)
- Vérifiez la synchronisation en temps réel

### **Pour Partager :**
- Donnez l'adresse IP réseau (192.168.1.75:3000)
- Assurez-vous d'être sur le même WiFi
- Créez des comptes différents pour chaque utilisateur

---

## 🎊 **C'est Parti !**

1. **Lancez** : `npm run dev`
2. **Attendez** : Backend + Frontend démarrent
3. **Testez** : Créez un compte et chattez
4. **Partagez** : Invitez vos amis sur l'IP réseau

**L'application Kouak est prête à l'emploi !** 🚀

