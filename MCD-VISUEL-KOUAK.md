
┌─────────────────────────────────────────────────────────────────────────────┐
│                         🎯 KOUAK MESSENGER - MCD                   │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────┐           ┌──────────────────────┐           ┌──────────────────────┐
│        USER          │           │      MESSAGE         │           │    PRIVATE_CHAT      │
│  👤 Utilisateurs     │           │   💬 Messages pub.   │           │   🔒 Chats privés    │
├──────────────────────┤           ├──────────────────────┤           ├──────────────────────┤
│ 🔑 id (PK)          │◄─────────┐│ 🔑 id (PK)          │           │ 🔑 id (PK)          │
│ 📧 email (UNIQUE)   │          ││ 📝 content          │           │ 👤 user1Id (FK)     │
│ 👤 username (UNIQUE)│          ││ 📅 createdAt        │           │ 👤 user2Id (FK)     │
│ 🔒 password         │          ││ ⏱️  updatedAt        │           │ ⏰ lastMessageAt     │
│ 📅 createdAt        │          ││ 👤 userId (FK)      │◄──────────┤ 📅 createdAt        │
│ ⏱️  updatedAt        │          │└──────────────────────┘           │ ⏱️  updatedAt        │
│ 🟢 isOnline         │          │                                   └──────────────────────┘
│ ⏰ lastSeen         │          │                                            │
└──────────────────────┘          │                                            │
         │                        │                                            │
         │                        │                                            │
         │                        │                                            │
         │                        │                                            │
         │                        │                                            ▼
         │                        │                   ┌──────────────────────┐
         │                        │                   │   PRIVATE_MESSAGE    │
         │                        │                   │  💬 Messages privés  │
         │                        │                   ├──────────────────────┤
         │                        │                   │ 🔑 id (PK)          │
         │                        │                   │ 📝 content          │
         │                        │                   │ 👤 senderId (FK)    │◄─┐
         │                        │                   │ 👤 receiverId (FK)  │◄─┼─┐
         │                        │                   │ 🔒 privateChatId(FK)│◄─┼─┼─┘
         │                        │                   │ 📅 createdAt        │  │ │
         │                        │                   │ ⏱️  updatedAt        │  │ │
         │                        │                   └──────────────────────┘  │ │
         │                        │                                            │ │
         └────────────────────────┼────────────────────────────────────────────┘ │
                                  │                                              │
                                  └──────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                              📋 RELATIONS                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│ 👤 USER ──[1:N]──► 💬 MESSAGE                                              │
│    Un utilisateur peut envoyer plusieurs messages publics                   │
│                                                                             │
│ 👤 USER ──[1:N]──► 🔒 PRIVATE_CHAT (user1)                                │
│    Un utilisateur peut être user1 dans plusieurs chats privés              │
│                                                                             │
│ 👤 USER ──[1:N]──► 🔒 PRIVATE_CHAT (user2)                                │
│    Un utilisateur peut être user2 dans plusieurs chats privés              │
│                                                                             │
│ 🔒 PRIVATE_CHAT ──[1:N]──► 💬 PRIVATE_MESSAGE                             │
│    Un chat privé peut contenir plusieurs messages privés                    │
│                                                                             │
│ 👤 USER ──[1:N]──► 💬 PRIVATE_MESSAGE (sender)                            │
│    Un utilisateur peut envoyer plusieurs messages privés                    │
│                                                                             │
│ 👤 USER ──[1:N]──► 💬 PRIVATE_MESSAGE (receiver)                          │
│    Un utilisateur peut recevoir plusieurs messages privés                   │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                           🔐 CONTRAINTES D'INTÉGRITÉ                        │
├─────────────────────────────────────────────────────────────────────────────┤
│ 📧 email : UNIQUE, NOT NULL, FORMAT EMAIL                                  │
│ 👤 username : UNIQUE, NOT NULL, 3-50 caractères                           │
│ 🔒 password : NOT NULL, hashé avec bcrypt                                  │
│ 📝 content : NOT NULL, 1-100000 caractères                                │
│ 👤 userId : FOREIGN KEY référence User.id                                 │
│ 👤 user1Id : FOREIGN KEY référence User.id                                │
│ 👤 user2Id : FOREIGN KEY référence User.id                                │
│ 👤 senderId : FOREIGN KEY référence User.id                               │
│ 👤 receiverId : FOREIGN KEY référence User.id                             │
│ 🔒 privateChatId : FOREIGN KEY référence PrivateChat.id                   │
│ ⚠️  user1Id ≠ user2Id (pas de chat avec soi-même)                         │
│ ⚠️  senderId ≠ receiverId (pas de message à soi-même)                     │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                           🎯 CARDINALITÉS DÉTAILLÉES                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│        [1]                    [0..N]                                       │
│      USER ────────────────► MESSAGE                                        │
│  Un utilisateur       Peut envoyer plusieurs                               │
│   (obligatoire)        messages (optionnel)                                │
│                                                                             │
│        [1]                    [0..N]                                       │
│      USER ────────────────► PRIVATE_CHAT (user1)                          │
│  Un utilisateur       Peut initier plusieurs                               │
│   (obligatoire)        chats privés (optionnel)                           │
│                                                                             │
│        [1]                    [0..N]                                       │
│      USER ────────────────► PRIVATE_CHAT (user2)                          │
│  Un utilisateur       Peut participer à plusieurs                          │
│   (obligatoire)        chats privés (optionnel)                           │
│                                                                             │
│        [1]                    [0..N]                                       │
│ PRIVATE_CHAT ──────────────► PRIVATE_MESSAGE                               │
│  Un chat privé         Peut contenir plusieurs                             │
│   (obligatoire)         messages (optionnel)                               │
│                                                                             │
│        [1]                    [0..N]                                       │
│      USER ────────────────► PRIVATE_MESSAGE (sender)                       │
│  Un utilisateur       Peut envoyer plusieurs                               │
│   (obligatoire)        messages privés (optionnel)                         │
│                                                                             │
│        [1]                    [0..N]                                       │
│      USER ────────────────► PRIVATE_MESSAGE (receiver)                     │
│  Un utilisateur       Peut recevoir plusieurs                              │
│   (obligatoire)        messages privés (optionnel)                         │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                              📊 STATISTIQUES                                │
├─────────────────────────────────────────────────────────────────────────────┤
│ 📋 Tables : 4                                                              │
│ 🔗 Relations : 6                                                           │
│ 🔑 Clés primaires : 4                                                      │
│ 🔗 Clés étrangères : 6                                                     │
│ 🚫 Contraintes UNIQUE : 2 (email, username)                               │
│ ⚡ Index recommandés : 8                                                   │
│ 🛡️  Niveau de sécurité : Élevé                                            │
│ 🔄 Support temps réel : Complet                                           │
└─────────────────────────────────────────────────────────────────────────────┘

```

## 🎨 LÉGENDE VISUELLE

| Symbole | Signification |
|---------|---------------|
| 🔑 | Clé primaire (Primary Key) |
| 🔗 | Clé étrangère (Foreign Key) |
| 📧 | Email (unique) |
| 👤 | Utilisateur/ID utilisateur |
| 📝 | Contenu de message |
| 📅 | Date de création |
| ⏱️ | Date de modification |
| 🟢 | Statut en ligne |
| ⏰ | Dernière activité |
| 🔒 | Chat/Message privé |
| 💬 | Message public |
| ⚠️ | Contrainte importante |

## 🛠️ IMPLÉMENTATION SEQUELIZE

```javascript
// Relations dans models/index.js
User.hasMany(Message, { foreignKey: 'userId', as: 'Messages' });
User.hasMany(PrivateChat, { foreignKey: 'user1Id', as: 'InitiatedChats' });
User.hasMany(PrivateChat, { foreignKey: 'user2Id', as: 'ParticipatedChats' });
User.hasMany(PrivateMessage, { foreignKey: 'senderId', as: 'SentPrivateMessages' });
User.hasMany(PrivateMessage, { foreignKey: 'receiverId', as: 'ReceivedPrivateMessages' });

Message.belongsTo(User, { foreignKey: 'userId', as: 'User' });

PrivateChat.belongsTo(User, { foreignKey: 'user1Id', as: 'User1' });
PrivateChat.belongsTo(User, { foreignKey: 'user2Id', as: 'User2' });
PrivateChat.hasMany(PrivateMessage, { foreignKey: 'privateChatId', as: 'Messages' });

PrivateMessage.belongsTo(User, { foreignKey: 'senderId', as: 'Sender' });
PrivateMessage.belongsTo(User, { foreignKey: 'receiverId', as: 'Receiver' });
PrivateMessage.belongsTo(PrivateChat, { foreignKey: 'privateChatId', as: 'Chat' });
```

---

**🎯 MCD conçu pour supporter :**
- ✅ Authentification sécurisée
- ✅ Messages publics en temps réel
- ✅ Messages privés en temps réel
- ✅ Statut en ligne/hors ligne
- ✅ Historique des conversations
- ✅ Notifications
- ✅ Suppression de messages
- ✅ Évolutivité future
