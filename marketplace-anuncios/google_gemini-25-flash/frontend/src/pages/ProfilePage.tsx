import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const ProfileContainer = styled.div`
  max-width: 800px;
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

  .profile-section {
    margin-bottom: 40px;
    border-bottom: 1px solid var(--gray-300);
    padding-bottom: 30px;

    &:last-child {
      border-bottom: none;
      padding-bottom: 0;
      margin-bottom: 0;
    }
  }

  h3 {
    margin-bottom: 20px;
    color: var(--primary-color);
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 15px;

    label {
      font-weight: bold;
      margin-bottom: 5px;
    }

    input {
      padding: 10px;
      border: 1px solid var(--gray-400);
      border-radius: var(--border-radius);
      font-size: 1rem;
    }

    button {
      background-color: var(--primary-color);
      color: var(--white-color);
      padding: 10px 15px;
      border-radius: var(--border-radius);
      font-size: 1rem;
      cursor: pointer;
      transition: background-color 0.3s ease;

      &:hover {
        background-color: darken(var(--primary-color), 10%);
      }
    }
  }

  .alert {
    margin-top: 20px;
  }
`;

const ProfilePage: React.FC = () => {
  const { user, logout } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [profileMessage, setProfileMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/users/profile');
        setName(res.data.name);
        setEmail(res.data.email);
      } catch (err: any) {
        console.error('Failed to fetch profile:', err);
        setProfileMessage({ type: 'danger', text: 'Failed to load profile data.' });
      }
    };
    fetchProfile();
  }, []);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMessage(null);
    try {
      const res = await api.put('/users/profile', { name, email });
      setProfileMessage({ type: 'success', text: res.data.message });
      // Optionally, refresh auth context user data if email changed and needs re-verification
    } catch (err: any) {
      setProfileMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to update profile' });
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (newPassword !== confirmNewPassword) {
      setPasswordMessage({ type: 'danger', text: 'New passwords do not match' });
      return;
    }

    try {
      const res = await api.put('/users/profile/change-password', { currentPassword, newPassword });
      setPasswordMessage({ type: 'success', text: res.data.message });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err: any) {
      setPasswordMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to change password' });
    }
  };

  return (
    <ProfileContainer>
      <h2>Meu Perfil</h2>

      <div className="profile-section">
        <h3>Informações Pessoais</h3>
        {profileMessage && <div className={`alert alert-${profileMessage.type}`}>{profileMessage.text}</div>}
        <form onSubmit={handleProfileUpdate}>
          <label htmlFor="name">Nome:</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <label htmlFor="email">Email:</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button type="submit">Atualizar Perfil</button>
        </form>
      </div>

      <div className="profile-section">
        <h3>Alterar Senha</h3>
        {passwordMessage && <div className={`alert alert-${passwordMessage.type}`}>{passwordMessage.text}</div>}
        <form onSubmit={handleChangePassword}>
          <label htmlFor="currentPassword">Senha Atual:</label>
          <input
            type="password"
            id="currentPassword"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
          <label htmlFor="newPassword">Nova Senha:</label>
          <input
            type="password"
            id="newPassword"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <label htmlFor="confirmNewPassword">Confirmar Nova Senha:</label>
          <input
            type="password"
            id="confirmNewPassword"
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            required
          />
          <button type="submit">Alterar Senha</button>
        </form>
      </div>
    </ProfileContainer>
  );
};

export default ProfilePage;
