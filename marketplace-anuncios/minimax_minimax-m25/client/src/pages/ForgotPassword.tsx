import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await api.post('/auth/forgot-password', { email });
      setMessage(response.data.message);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Request failed');
    }
    setLoading(false);
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 400 }}>
        <div className="card" style={{ padding: '2rem' }}>
          <h1 className="page-title" style={{ textAlign: 'center' }}>Recuperar Senha</h1>
          
          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          {!message && (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Digite seu e-mail</label>
                <input
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                {loading ? 'Enviando...' : 'Enviar Link'}
              </button>
            </form>
          )}

          <div style={{ marginTop: '1rem', textAlign: 'center' }}>
            <Link to="/login">Voltar ao Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
