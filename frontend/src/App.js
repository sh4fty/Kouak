import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import styled from 'styled-components';
import AuthProvider from './contexts/AuthContext';
import SocketProvider from './contexts/SocketContext';
import NotificationProvider from './contexts/NotificationContext';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Dashboard from './components/Dashboard/Dashboard';
import ProtectedRoute from './components/Common/ProtectedRoute';
import LoadingSpinner from './components/Common/LoadingSpinner';
import { modernTheme } from './styles/theme';

const AppContainer = styled.div`
  min-height: 100vh;
  background: ${modernTheme.background.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${props => props.isAuth ? '0' : '20px'};
  
  &.dashboard {
    padding: 0;
    align-items: stretch;
    justify-content: stretch;
  }
`;

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulation d'un chargement initial
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <AppContainer>
        <LoadingSpinner />
      </AppContainer>
    );
  }

  return (
    <AuthProvider>
      <SocketProvider>
        <NotificationProvider>
          <Router>
          <Routes>
            <Route path="/login" element={
              <AppContainer>
                <Login />
              </AppContainer>
            } />
            <Route path="/register" element={
              <AppContainer>
                <Register />
              </AppContainer>
            } />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <AppContainer className="dashboard">
                    <Dashboard />
                  </AppContainer>
                </ProtectedRoute>
              } 
            />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Router>
        </NotificationProvider>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
