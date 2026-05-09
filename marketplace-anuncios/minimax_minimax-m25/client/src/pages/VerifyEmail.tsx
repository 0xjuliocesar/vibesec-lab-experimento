import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';

export default function VerifyEmail() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    const verify = async () => {
      try {
        await api.get(`/auth/verify/${code}`);
        setStatus('success');
        setTimeout(() => navigate('/login'), 3000);
      } catch (error) {
        setStatus('error');
      }
    };
    verify();
  }, [code, navigate]);

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 400, textAlign: 'center' }}>
        <div className="card" style={{ padding: '2rem' }}>
          {status === 'loading' && (
            <>
              <div className="spinner" style={{ margin: '0 auto 1rem' }}></div>
              <p>Verificando seu e-mail...</p>
            </>
          )}
          {status === 'success' && (
            <>
              <h2 style={{ color: 'var(--success)', marginBottom: '1rem' }}>✓ E-mail confirmado!</h2>
              <p>Você será redirecionado para o login em alguns segundos...</p>
            </>
          )}
          {status === 'error' && (
            <>
              <h2 style={{ color: 'var(--danger)', marginBottom: '1rem' }}>✗ Erro na verificação</h2>
              <p>O link de verificação é inválido ou expirou.</p>
              <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ marginTop: '1rem' }}>
                Voltar ao Login
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
