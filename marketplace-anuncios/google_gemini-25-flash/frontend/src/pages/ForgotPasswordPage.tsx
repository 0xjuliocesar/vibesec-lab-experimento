import React, { useState } from 'react';
import styled from 'styled-components';
import api from '../services/api';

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

  .alert {
    margin-top: 20px;
  }
`;

const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage({ type: 'success', text: res.data.message });
    } catch (err: any) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to send reset link' });
    }
  };

  return (
    <FormContainer>
      <h2>Recuperar Senha</h2>
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}
      <p>Digite seu email para receber um link de recuperação de senha.</p>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button type="submit">Enviar Link de Recuperação</button>
      </form>
    </FormContainer>
  );
};

export default ForgotPasswordPage;
