import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// Configuration de base d'axios - Détection automatique de l'environnement
const API_BASE_URL = window.location.hostname === 'localhost' 
  ? 'http://localhost:5000' 
  : window.location.hostname === '192.168.1.75'
  ? 'http://192.168.1.75:5000'
  : 'http://172.27.144.1:5000';
axios.defaults.baseURL = API_BASE_URL;

// Debug: Afficher l'URL API utilisée
console.log('🔧 API Backend URL:', API_BASE_URL, '(détecté depuis:', window.location.hostname, ')');

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // Configuration d'axios avec le token
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Vérifier la validité du token au chargement
      checkAuth();
    } else {
      delete axios.defaults.headers.common['Authorization'];
      setLoading(false);
    }
  }, [token]);

  const checkAuth = async () => {
    try {
      const response = await axios.get('/api/auth/me');
      if (response.data.success) {
        setUser(response.data.user);
      } else {
        logout();
      }
    } catch (error) {
      console.error('Erreur de vérification de l\'authentification:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      
      if (response.data.success) {
        const { token: newToken, user: userData } = response.data;
        
        // Sauvegarder le token
        localStorage.setItem('token', newToken);
        setToken(newToken);
        setUser(userData);
        
        // Configurer axios
        axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        
        return { success: true, message: response.data.message };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur de connexion';
      return { success: false, message };
    }
  };

  const register = async (username, email, password) => {
    try {
      const response = await axios.post('/api/auth/register', {
        username,
        email,
        password
      });
      
      if (response.data.success) {
        const { token: newToken, user: userData } = response.data;
        
        // Sauvegarder le token
        localStorage.setItem('token', newToken);
        setToken(newToken);
        setUser(userData);
        
        // Configurer axios
        axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        
        return { success: true, message: response.data.message };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de l\'inscription';
      return { success: false, message };
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await axios.post('/api/auth/logout');
      }
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      // Nettoyer les données locales
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
      delete axios.defaults.headers.common['Authorization'];
    }
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
