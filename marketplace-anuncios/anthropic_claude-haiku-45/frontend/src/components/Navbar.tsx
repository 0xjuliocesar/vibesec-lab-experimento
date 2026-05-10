import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { FiMenu, FiX, FiLogOut, FiUser, FiMessageSquare } from 'react-icons/fi';
import './Navbar.css';

const Navbar: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          MarketPlace
        </Link>

        <button className="menu-toggle" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <FiX /> : <FiMenu />}
        </button>

        <div className={`navbar-menu ${isOpen ? 'active' : ''}`}>
          <Link to="/" className="nav-link" onClick={() => setIsOpen(false)}>
            Home
          </Link>

          {isAuthenticated ? (
            <>
              <Link to="/create-ad" className="nav-link" onClick={() => setIsOpen(false)}>
                Publicar Anúncio
              </Link>
              <Link to="/my-ads" className="nav-link" onClick={() => setIsOpen(false)}>
                Meus Anúncios
              </Link>
              <Link to="/messages" className="nav-link" onClick={() => setIsOpen(false)}>
                <FiMessageSquare /> Mensagens
              </Link>
              <Link to="/profile" className="nav-link" onClick={() => setIsOpen(false)}>
                <FiUser /> Perfil
              </Link>
              {user?.role === 'admin' && (
                <Link to="/admin" className="nav-link admin" onClick={() => setIsOpen(false)}>
                  Admin
                </Link>
              )}
              <button className="nav-logout" onClick={handleLogout}>
                <FiLogOut /> Sair
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link" onClick={() => setIsOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="nav-link register" onClick={() => setIsOpen(false)}>
                Registrar
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
