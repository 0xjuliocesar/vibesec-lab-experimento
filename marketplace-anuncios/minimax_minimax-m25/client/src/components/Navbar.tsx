import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { useState, useEffect } from 'react';
import api from '../api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      api.get('/messages/unread').then(res => setUnreadCount(res.data.count));
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-content">
        <Link to="/" className="navbar-brand">
          🛒 Marketplace
        </Link>
        
        <div className="navbar-nav">
          {user ? (
            <>
              <Link to="/create-listing" className="btn btn-primary btn-sm">
                + Novo Anúncio
              </Link>
              <Link to="/my-listings" className="btn btn-secondary btn-sm">
                Meus Anúncios
              </Link>
              <Link to="/messages" className="btn btn-secondary btn-sm" style={{ position: 'relative' }}>
                Mensagens
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: -5,
                    right: -5,
                    background: 'var(--danger)',
                    color: 'white',
                    borderRadius: '50%',
                    width: 18,
                    height: 18,
                    fontSize: '0.7rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {unreadCount}
                  </span>
                )}
              </Link>
              {user.isAdmin && (
                <Link to="/admin" className="btn btn-secondary btn-sm">
                  Admin
                </Link>
              )}
              <Link to="/profile" className="btn btn-secondary btn-sm">
                {user.avatar ? (
                  <img src={user.avatar} alt="" className="avatar avatar-sm" />
                ) : (
                  user.name.split(' ')[0]
                )}
              </Link>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                Sair
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Entrar
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Cadastrar
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
