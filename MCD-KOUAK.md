┌─────────────────────────────┐
│         UTILISATEUR         │
├─────────────────────────────┤
│ 🔑 id : INTEGER (PK)        │
│ 📝 username : VARCHAR(30)   │
│ 📧 email : VARCHAR(255)     │
│ 🔒 password : VARCHAR(255)  │
│ 🟢 isOnline : BOOLEAN       │
│ ⏰ lastSeen : DATETIME      │
│ 📅 createdAt : DATETIME     │
│ 📅 updatedAt : DATETIME     │
└─────────────────────────────┘
              │
              │ 1:N (écrit)
              ▼
┌─────────────────────────────┐
│         MESSAGE             │
├─────────────────────────────┤
│ 🔑 id : INTEGER (PK)        │
│ 💬 content : TEXT           │
│ 👤 userId : INTEGER (FK)    │
│ 📅 createdAt : DATETIME     │
│ 📅 updatedAt : DATETIME     │
└─────────────────────────────┘

┌─────────────────────────────┐
│      CHAT_PRIVE             │
├─────────────────────────────┤
│ 🔑 id : INTEGER (PK)        │
│ 👤 user1Id : INTEGER (FK)   │
│ 👤 user2Id : INTEGER (FK)   │
│ ⏰ lastMessageAt : DATETIME │
│ 📅 createdAt : DATETIME     │
│ 📅 updatedAt : DATETIME     │
└─────────────────────────────┘
              │
              │ 1:N (contient)
              ▼
┌─────────────────────────────┐
│      MESSAGE_PRIVE          │
├─────────────────────────────┤
│ 🔑 id : INTEGER (PK)        │
│ 💬 content : TEXT           │
│ 📂 privateChatId : INT (FK) │
│ 👤 senderId : INTEGER (FK)  │
│ 👤 receiverId : INTEGER(FK) │
│ 📅 createdAt : DATETIME     │
│ 📅 updatedAt : DATETIME     │
└─────────────────────────────┘
```

## 🔗 **RELATIONS DÉTAILLÉES**

### **1. UTILISATEUR → MESSAGE (1:N)**
- **Cardinalité** : Un utilisateur peut écrire plusieurs messages
- **Contrainte** : Un message appartient à un seul utilisateur
- **Clé étrangère** : `userId` dans MESSAGE

### **2. UTILISATEUR → CHAT_PRIVE (N:M)**
- **Cardinalité** : Un utilisateur peut participer à plusieurs chats privés
- **Contrainte** : Un chat privé implique exactement 2 utilisateurs
- **Clés étrangères** : `user1Id` et `user2Id` dans CHAT_PRIVE

### **3. CHAT_PRIVE → MESSAGE_PRIVE (1:N)**
- **Cardinalité** : Un chat privé contient plusieurs messages
- **Contrainte** : Un message privé appartient à un seul chat
- **Clé étrangère** : `privateChatId` dans MESSAGE_PRIVE

### **4. UTILISATEUR → MESSAGE_PRIVE (1:N)**
- **Cardinalité** : Un utilisateur peut envoyer plusieurs messages privés
- **Contrainte** : Un message privé a un expéditeur et un destinataire
- **Clés étrangères** : `senderId` et `receiverId` dans MESSAGE_PRIVE

## 📋 **CONTRAINTES D'INTÉGRITÉ**

### **🔑 Clés Primaires**
- Chaque table a un `id` auto-incrémenté unique

### **🔗 Clés Étrangères**
- `MESSAGE.userId` → `UTILISATEUR.id`
- `CHAT_PRIVE.user1Id` → `UTILISATEUR.id`
- `CHAT_PRIVE.user2Id` → `UTILISATEUR.id`
- `MESSAGE_PRIVE.privateChatId` → `CHAT_PRIVE.id`
- `MESSAGE_PRIVE.senderId` → `UTILISATEUR.id`
- `MESSAGE_PRIVE.receiverId` → `UTILISATEUR.id`

### **✅ Contraintes Métier**
- `UTILISATEUR.email` : UNIQUE
- `UTILISATEUR.username` : UNIQUE
- `CHAT_PRIVE.user1Id` ≠ `CHAT_PRIVE.user2Id` (pas de chat avec soi-même)
- `CHAT_PRIVE` : Combinaison (user1Id, user2Id) unique (pas de doublons)

## 📊 **REQUÊTES TYPES**

### **💬 Messages du chat groupe**
```sql
SELECT m.content, m.createdAt, u.username 
FROM MESSAGE m 
JOIN UTILISATEUR u ON m.userId = u.id 
ORDER BY m.createdAt DESC
```

### **👥 Chats privés d'un utilisateur**
```sql
SELECT pc.id, pc.lastMessageAt,
       CASE WHEN pc.user1Id = ? 
            THEN u2.username 
            ELSE u1.username END as otherUser
FROM CHAT_PRIVE pc
JOIN UTILISATEUR u1 ON pc.user1Id = u1.id
JOIN UTILISATEUR u2 ON pc.user2Id = u2.id
WHERE pc.user1Id = ? OR pc.user2Id = ?
ORDER BY pc.lastMessageAt DESC
```

### **💌 Messages d'un chat privé**
```sql
SELECT mp.content, mp.createdAt, u.username
FROM MESSAGE_PRIVE mp
JOIN UTILISATEUR u ON mp.senderId = u.id
WHERE mp.privateChatId = ?
ORDER BY mp.createdAt ASC
```

---

## 🏗️ **IMPLÉMENTATION SEQUELIZE**

### **📁 Fichiers modèles :**
- `models/user.js` → UTILISATEUR
- `models/message.js` → MESSAGE  
- `models/privateChat.js` → CHAT_PRIVE
- `models/privateMessage.js` → MESSAGE_PRIVE
- `models/index.js` → Associations

### **🔗 Associations Sequelize :**
```javascript
// User ↔ Messages
User.hasMany(Message, { foreignKey: 'userId' });
Message.belongsTo(User, { foreignKey: 'userId' });

// User ↔ PrivateChats
User.hasMany(PrivateChat, { foreignKey: 'user1Id', as: 'ChatsAsUser1' });
User.hasMany(PrivateChat, { foreignKey: 'user2Id', as: 'ChatsAsUser2' });
PrivateChat.belongsTo(User, { foreignKey: 'user1Id', as: 'User1' });
PrivateChat.belongsTo(User, { foreignKey: 'user2Id', as: 'User2' });

// PrivateChat ↔ PrivateMessages
PrivateChat.hasMany(PrivateMessage, { foreignKey: 'privateChatId' });
PrivateMessage.belongsTo(PrivateChat, { foreignKey: 'privateChatId' });

// User ↔ PrivateMessages
User.hasMany(PrivateMessage, { foreignKey: 'senderId', as: 'SentMessages' });
User.hasMany(PrivateMessage, { foreignKey: 'receiverId', as: 'ReceivedMessages' });
PrivateMessage.belongsTo(User, { foreignKey: 'senderId', as: 'Sender' });
PrivateMessage.belongsTo(User, { foreignKey: 'receiverId', as: 'Receiver' });
```

---

## 🎯 **ÉVOLUTIONS POSSIBLES**

### **📈 Améliorations futures :**
- **SALON** : Channels thématiques (gaming, général, etc.)
- **FICHIER** : Upload d'images, documents
- **GROUPE** : Chats privés à plus de 2 personnes
- **STATUT** : Messages lus/non lus avec timestamps
- **MODERATION** : Rôles admin, modérateur

---

**🎓 Ce MCD respecte les bonnes pratiques et est extensible ! 🚀**
