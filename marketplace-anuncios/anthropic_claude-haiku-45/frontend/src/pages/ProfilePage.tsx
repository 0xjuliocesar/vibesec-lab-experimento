import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { userService } from '../services/user.service';
import { reviewService } from '../services/review.service';
import toast from 'react-hot-toast';
import './ProfilePage.css';

const ProfilePage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const { user: currentUser } = useAuthStore();
  const isOwnProfile = !userId || userId === currentUser?.id;

  const [profile, setProfile] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<any>({
    name: '',
    phone: '',
    city: '',
    state: '',
    bio: '',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    fetchProfile();
  }, [userId, currentUser?.id]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const profileId = userId || currentUser?.id;
      if (!profileId) return;

      const profileResponse = await userService.getUserPublicProfile(profileId);
      setProfile(profileResponse.data.data);

      const reviewsResponse = await reviewService.getUserReviews(profileId);
      setReviews(reviewsResponse.data.data);

      if (isOwnProfile) {
        const ownProfileResponse = await userService.getProfile();
        setFormData(ownProfileResponse.data.data);
      }
    } catch (error) {
      toast.error('Erro ao carregar perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await userService.updateProfile(formData);
      toast.success('Perfil atualizado com sucesso!');
      setIsEditing(false);
      fetchProfile();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao atualizar perfil');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Senhas não conferem');
      return;
    }

    try {
      await userService.changePassword(
        passwordData.currentPassword,
        passwordData.newPassword,
      );
      toast.success('Senha alterada com sucesso!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao alterar senha');
    }
  };

  if (loading) return <div className="loading">Carregando...</div>;
  if (!profile) return <div className="error">Perfil não encontrado</div>;

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar">
            {profile.avatar ? (
              <img src={profile.avatar} alt={profile.name} />
            ) : (
              <div className="avatar-placeholder">{profile.name.charAt(0)}</div>
            )}
          </div>
          <div className="profile-info">
            <h1>{profile.name}</h1>
            <p className="location">
              {profile.city}, {profile.state}
            </p>
            <div className="rating">
              <span>⭐ {profile.rating.toFixed(1)}</span>
              <span>({profile.reviewCount} avaliações)</span>
            </div>
            {profile.bio && <p className="bio">{profile.bio}</p>}
          </div>
        </div>

        {isOwnProfile && (
          <div className="profile-actions">
            <button
              className="btn-edit"
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? 'Cancelar' : 'Editar Perfil'}
            </button>
          </div>
        )}

        {isOwnProfile && isEditing && (
          <div className="edit-form">
            <h2>Editar Perfil</h2>
            <form onSubmit={handleUpdateProfile}>
              <div className="form-group">
                <label>Nome</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleProfileChange}
                />
              </div>
              <div className="form-group">
                <label>Telefone</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleProfileChange}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Cidade</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleProfileChange}
                  />
                </div>
                <div className="form-group">
                  <label>Estado</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleProfileChange}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Bio</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleProfileChange}
                  rows={4}
                />
              </div>
              <button type="submit" className="btn-submit">
                Salvar Alterações
              </button>
            </form>

            <div className="change-password">
              <h3>Alterar Senha</h3>
              <form onSubmit={handleChangePassword}>
                <div className="form-group">
                  <label>Senha Atual</label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Nova Senha</label>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Confirmar Senha</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                </div>
                <button type="submit" className="btn-submit">
                  Alterar Senha
                </button>
              </form>
            </div>
          </div>
        )}

        <div className="reviews-section">
          <h2>Avaliações ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <p>Nenhuma avaliação ainda</p>
          ) : (
            <div className="reviews-list">
              {reviews.map((review) => (
                <div key={review.id} className="review-item">
                  <div className="review-header">
                    <span className="reviewer-name">{review.reviewer.name}</span>
                    <span className="rating">{'⭐'.repeat(review.rating)}</span>
                  </div>
                  {review.comment && <p className="review-comment">{review.comment}</p>}
                  <span className="review-type">{review.reviewType}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
