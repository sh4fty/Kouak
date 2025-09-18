import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../../contexts/AuthContext';
import { modernTheme } from '../../styles/theme';

const RegisterContainer = styled.div`
  background: ${modernTheme.background.secondary};
  padding: 40px;
  border-radius: 20px;
  box-shadow: ${modernTheme.shadows.large};
  border: 1px solid ${modernTheme.interactive.border};
  width: 100%;
  max-width: 400px;
`;

const Title = styled.h1`
  color: ${modernTheme.text.primary};
  margin-bottom: 30px;
  text-align: center;
  font-size: 28px;
  font-weight: 600;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  color: ${modernTheme.text.secondary};
  font-weight: 500;
  font-size: 14px;
`;

const Input = styled.input`
  padding: 12px 16px;
  border: 2px solid ${modernTheme.interactive.border};
  border-radius: 10px;
  font-size: 16px;
  transition: all 0.3s ease;
  background: ${modernTheme.background.tertiary};
  color: ${modernTheme.text.primary};

  &:focus {
    outline: none;
    border-color: ${modernTheme.primary.orange};
    box-shadow: 0 0 0 3px ${modernTheme.primary.orange}20;
  }

  &::placeholder {
    color: ${modernTheme.text.muted};
  }
`;

const Button = styled.button`
  background: ${modernTheme.gradients.primary};
  color: white;
  padding: 14px;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 10px;

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${modernTheme.shadows.glow};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const ErrorMessage = styled.div`
  background: #fee;
  border: 1px solid #fcc;
  color: #c33;
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  text-align: center;
`;

const SuccessMessage = styled.div`
  background: #efe;
  border: 1px solid #cfc;
  color: #3c3;
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  text-align: center;
`;

const LinkText = styled.p`
  text-align: center;
  margin-top: 20px;
  color: ${modernTheme.text.secondary};
  
  a {
    color: ${modernTheme.primary.orangeLight};
    text-decoration: none;
    font-weight: 500;
    
    &:hover {
      text-decoration: underline;
      color: ${modernTheme.text.accent};
    }
  }
`;

const PasswordRequirements = styled.div`
  background: ${modernTheme.background.tertiary};
  padding: 12px;
  border-radius: 8px;
  font-size: 12px;
  color: ${modernTheme.text.muted};
  margin-top: 5px;
`;

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Effacer les messages d'erreur lors de la saisie
    if (message.text) {
      setMessage({ type: '', text: '' });
    }
  };

  const validateForm = () => {
    if (formData.password !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'Les mots de passe ne correspondent pas' });
      return false;
    }
    
    if (formData.password.length < 6) {
      setMessage({ type: 'error', text: 'Le mot de passe doit contenir au moins 6 caractères' });
      return false;
    }

    if (formData.username.length < 3) {
      setMessage({ type: 'error', text: 'Le nom d\'utilisateur doit contenir au moins 3 caractères' });
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      const result = await register(formData.username, formData.email, formData.password);
      
      if (result.success) {
        setMessage({ type: 'success', text: result.message });
        // Navigation automatique gérée par useEffect
      } else {
        setMessage({ type: 'error', text: result.message });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Une erreur inattendue s\'est produite' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <RegisterContainer>
      <Title>Rejoindre Kouak</Title>
      
      {message.text && (
        message.type === 'error' ? (
          <ErrorMessage>{message.text}</ErrorMessage>
        ) : (
          <SuccessMessage>{message.text}</SuccessMessage>
        )
      )}

      <Form onSubmit={handleSubmit}>
        <InputGroup>
          <Label htmlFor="username">Nom d'utilisateur</Label>
          <Input
            type="text"
            id="username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Votre nom d'utilisateur"
            required
            disabled={loading}
            minLength={3}
            maxLength={30}
          />
        </InputGroup>

        <InputGroup>
          <Label htmlFor="email">Email</Label>
          <Input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="votre@email.com"
            required
            disabled={loading}
          />
        </InputGroup>

        <InputGroup>
          <Label htmlFor="password">Mot de passe</Label>
          <Input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Votre mot de passe"
            required
            disabled={loading}
            minLength={6}
          />
          <PasswordRequirements>
            Le mot de passe doit contenir au moins 6 caractères
          </PasswordRequirements>
        </InputGroup>

        <InputGroup>
          <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
          <Input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirmez votre mot de passe"
            required
            disabled={loading}
          />
        </InputGroup>

        <Button type="submit" disabled={loading}>
          {loading ? 'Inscription...' : 'S\'inscrire'}
        </Button>
      </Form>

      <LinkText>
        Déjà un compte ? <Link to="/login">Se connecter</Link>
      </LinkText>
    </RegisterContainer>
  );
};

export default Register;
