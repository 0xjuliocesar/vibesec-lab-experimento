import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../../context/AuthContext';

const HeaderContainer = styled.header`
  background-color: var(--dark-color);
  color: var(--white-color);
  padding: 1rem 0;
  box-shadow: var(--box-shadow);
`;

const Nav = styled.nav`
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 15px;
`;

const Logo = styled(Link)`
  color: var(--white-color);
  font-size: 1.8rem;
  font-weight: bold;
  text-decoration: none;
`;

const NavLinks = styled.ul`
  display: flex;
  gap: 20px;
`;

const NavItem = styled.li`
  a {
    color: var(--white-color);
    text-decoration: none;
    font-weight: 500;
    transition: color 0.2s ease-in-out;

    &:hover {
      color: var(--primary-color);
      text-decoration: none;
    }
  }
`;

const AuthButtons = styled.div`
  display: flex;
  gap: 10px;

  button {
    background-color: var(--primary-color);
    color: var(--white-color);
    padding: 0.5rem 1rem;
    border-radius: var(--border-radius);
    cursor: pointer;
    border: none;

    &:hover {
      background-color: darken(var(--primary-color), 10%);
    }
  }
`;

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <HeaderContainer>
      <Nav>
        <Logo to="/">Marketplace</Logo>
        <NavLinks>
          <NavItem><Link to="/">Home</Link></NavItem>
          {user && <NavItem><Link to="/my-products">Meus Anúncios</Link></NavItem>}
          {user && <NavItem><Link to="/create-product">Anunciar</Link></NavItem>}
          {user && <NavItem><Link to="/chat">Mensagens</Link></NavItem>}
          {user?.role === 'admin' && <NavItem><Link to="/admin">Admin</Link></NavItem>}
        </NavLinks>
        <AuthButtons>
          {user ? (
            <>
              <NavItem><Link to="/profile">Olá, {user.name.split(' ')[0]}</Link></NavItem>
              <button onClick={handleLogout}>Sair</button>
            </>
          ) : (
            <>
              <Link to="/login"><button>Entrar</button></Link>
              <Link to="/register"><button>Cadastrar</button></Link>
            </>
          )}
        </AuthButtons>
      </Nav>
    </HeaderContainer>
  );
};

export default Header;
