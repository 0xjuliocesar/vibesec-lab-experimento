import React, { useState } from 'react';
import styled from 'styled-components';
import api from '../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const FormContainer = styled.div`
  max-width: 500px;
  margin: 50px auto;
  padding: 30px;
  background-color: var(--white-color);
  border-radius: var(--border-radius);
  box-shadow: var(--box-shadow);

  h2 {
    text-align: center;
    margin-bottom: 30px;
    color: var(--dark-color);
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  input {
    padding: 12px;
    border: 1px solid var(--gray-400);
    border-radius: var(--border-radius);
    font-size: 1rem;
  }

  button {
    background-color: var(--primary-color);
    color: var(--white-color);
    padding: 12px;
    border-radius: var(--border-radius);
    font-size: 1.1rem;
    font-weight: bold;
    cursor: pointer;
    transition: background-color 0.3s ease;

    &:hover {
      background-color: darken(var(--primary-color), 10%);
    }
  }

  p {
    text-align: center;
    margin-top: 20px;

    a {
      color: var(--primary-color);
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }
  }
`;

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data.token);
      navigate('/');
    } catch (err: any) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Login failed' });
    }
  };

  return (
    <FormContainer>
      <h2>Entrar</h2>
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Entrar</button>
      </form>
      <p>
        Esqueceu sua senha? <Link to="/forgot-password">Recuperar senha</Link>
      </p>
      <p>
        Não tem uma conta? <Link to="/register">Cadastre-se</Link>
      </p>
    </FormContainer>
  );
};

export default LoginPage;
