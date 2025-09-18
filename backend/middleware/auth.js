const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Middleware pour vérifier le token JWT dans les routes HTTP
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'Token d\'accès requis' 
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_secret_key');
    
    // Vérifier si l'utilisateur existe toujours
    const user = await User.findByPk(decoded.userId);
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Utilisateur introuvable' 
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Erreur de vérification du token:', error);
    return res.status(403).json({ 
      success: false, 
      message: 'Token invalide' 
    });
  }
};

// Middleware pour vérifier le token JWT dans les connexions Socket.io
const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('Token d\'authentification requis'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_secret_key');
    
    // Vérifier si l'utilisateur existe toujours
    const user = await User.findByPk(decoded.userId);
    if (!user) {
      return next(new Error('Utilisateur introuvable'));
    }

    // Mettre à jour le statut en ligne
    await user.update({ 
      isOnline: true, 
      lastSeen: new Date() 
    });

    socket.user = user;
    next();
  } catch (error) {
    console.error('Erreur d\'authentification Socket.io:', error);
    next(new Error('Token invalide'));
  }
};

// Utilitaire pour générer un token JWT
const generateToken = (userId) => {
  return jwt.sign(
    { userId }, 
    process.env.JWT_SECRET || 'your_secret_key',
    { expiresIn: '24h' }
  );
};

module.exports = {
  authenticateToken,
  authenticateSocket,
  generateToken
};
