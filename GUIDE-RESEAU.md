# 🌐 Guide Réseau - Kouak Chat

## 🚨 **Solution Rapide pour votre Ami**

### **Étape 1 : Démarrage Local (VOUS)**
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run start:network
```

### **Étape 2 : Accès Réseau (VOTRE AMI)**
Votre ami doit aller sur : **http://192.168.1.75:3000**

---

## 🔧 **Dépannage**

### **Si votre ami ne voit rien :**

1. **Vérifiez que vous êtes sur le même WiFi**
2. **Testez vous-même l'adresse réseau :**
   - Ouvrez http://192.168.1.75:3000 sur VOTRE navigateur
   - Si ça ne marche pas chez vous, ça ne marchera pas chez votre ami

3. **Si l'adresse réseau ne marche pas :**
   ```bash
   # Utilisez cette commande pour trouver votre vraie IP
   ipconfig | findstr "IPv4"
   ```
   - Remplacez 192.168.1.75 par votre vraie IP
   - Exemple : si votre IP est 192.168.0.100, utilisez http://192.168.0.100:3000

### **Si les serveurs ne démarrent pas :**

1. **Nettoyez les processus :**
   ```bash
   taskkill /f /im node.exe
   ```

2. **Démarrez manuellement :**
   ```bash
   # Terminal 1
   cd backend
   npm run dev
   
   # Terminal 2 (nouveau terminal)
   cd frontend  
   npm run start:network
   ```

### **Configuration Alternative (si HOST=0.0.0.0 pose problème) :**

Modifiez `frontend/package.json` :
```json
"start:network": "set HOST=192.168.1.75 && react-scripts start"
```

---

## 📱 **Test de Connectivité**

### **Pour VOUS :**
- Local : http://localhost:3000 ✅
- Réseau : http://192.168.1.75:3000 ✅

### **Pour votre AMI :**
- http://192.168.1.75:3000 ✅

---

## 🔍 **Diagnostics**

### **Vérifier les ports :**
```bash
netstat -ano | findstr ":3000 :5000"
```

### **Vérifier votre IP :**
```bash
ipconfig | findstr "IPv4"
```

### **Tester la connectivité :**
1. **Vous** : Ouvrez http://192.168.1.75:3000
2. **Si ça marche** → Votre ami peut y accéder
3. **Si ça ne marche pas** → Problème de configuration

---

## ⚡ **Solution de Secours**

Si rien ne fonctionne, utilisez **ngrok** (gratuit) :

1. **Installez ngrok :**
   ```bash
   npm install -g ngrok
   ```

2. **Exposez votre frontend :**
   ```bash
   ngrok http 3000
   ```

3. **Partagez l'URL ngrok** à votre ami (ex: https://abc123.ngrok.io)

---

## 📞 **Support**

**Problème courant :** Frontend ne démarre pas en mode réseau
**Solution :** Utilisez `npm start` (local) et testez d'abord chez vous

**Adresse de test principale :** http://192.168.1.75:3000
