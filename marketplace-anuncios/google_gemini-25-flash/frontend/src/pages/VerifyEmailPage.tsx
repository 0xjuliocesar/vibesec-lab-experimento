import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import styled from 'styled-components';
import api from '../services/api';

const VerifyContainer = styled.div`
  max-width: 600px;
  margin: 50px auto;
  padding: 30px;
  background-color: var(--white-color);
  border-radius: var(--border-radius);
  box-shadow: var(--box-shadow);
  text-align: center;

  h2 {
    margin-bottom: 20px;
    color: var(--dark-color);
  }

  p {
    margin-bottom: 20px;
    font-size: 1.1rem;
  }

  .alert {
    margin-top: 20px;
  }

  a {
    display: inline-block;
    margin-top: 20px;
    background-color: var(--primary-color);
    color: var(--white-color);
    padding: 10px 20px;
    border-radius: var(--border-radius);
    text-decoration: none;
    transition: background-color 0.3s ease;

    &:hover {
      background-color: darken(var(--primary-color), 10%);
    }
  }
`;

const VerifyEmailPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const res = await api.get(`/auth/verify-email/${token}`);
        setMessage({ type: 'success', text: res.data.message });
      } catch (err: any) {
        setMessage({ type: 'danger', text: err.response?.data?.message || 'Email verification failed' });
      }
      setLoading(false);
    };

    if (token) {
      verifyEmail();
    } else {
      setMessage({ type: 'danger', text: 'No verification token provided.' });
      setLoading(false);
    }
  }, [token]);

  return (
    <VerifyContainer>
      <h2>Verificação de Email</h2>
      {loading ? (
        <p>Verificando seu email...</p>
      ) : (
        <>
          {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}
          {message?.type === 'success' && (
            <p>
              Seu email foi verificado com sucesso. Você pode agora fazer login.
              <Link to="/login">Ir para Login</Link>
            </p>
          )}
          {message?.type === 'danger' && (
            <p>
              Houve um problema ao verificar seu email. Por favor, tente novamente ou entre em contato com o suporte.
            </p>
          )}
        </>
      )}
    </VerifyContainer>
  );
};

export default VerifyEmailPage;
