import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adService } from '../services/ad.service';
import toast from 'react-hot-toast';
import './AdFormPage.css';

const EditAdPage: React.FC = () => {
  const { adId } = useParams<{ adId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    categoryId: '',
    city: '',
    state: '',
    photos: [] as string[],
  });
  const [photoInput, setPhotoInput] = useState('');

  useEffect(() => {
    fetchAd();
  }, [adId]);

  const fetchAd = async () => {
    try {
      if (!adId) return;
      const response = await adService.getAdById(adId);
      const ad = response.data.data;
      setFormData({
        title: ad.title,
        description: ad.description,
        price: ad.price.toString(),
        categoryId: ad.categoryId,
        city: ad.city,
        state: ad.state,
        photos: ad.photos.map((p: any) => p.url),
      });
    } catch (error) {
      toast.error('Erro ao carregar anúncio');
      navigate('/my-ads');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddPhoto = () => {
    if (photoInput && formData.photos.length < 5) {
      setFormData((prev) => ({
        ...prev,
        photos: [...prev.photos, photoInput],
      }));
      setPhotoInput('');
    } else if (formData.photos.length >= 5) {
      toast.error('Máximo de 5 fotos permitidas');
    }
  };

  const handleRemovePhoto = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.photos.length === 0) {
      toast.error('Adicione pelo menos uma foto');
      return;
    }

    try {
      setSubmitting(true);
      if (!adId) return;
      await adService.updateAd(adId, {
        ...formData,
        price: parseFloat(formData.price),
      });
      toast.success('Anúncio atualizado com sucesso!');
      navigate('/my-ads');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao atualizar anúncio');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading">Carregando...</div>;

  return (
    <div className="ad-form-page">
      <div className="form-container">
        <h1>Editar Anúncio</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Título</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Descrição</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={6}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Preço (R$)</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                step="0.01"
                min="0"
              />
            </div>
            <div className="form-group">
              <label>Categoria</label>
              <select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                required
              >
                <option value="">Selecione uma categoria</option>
                <option value="1">Eletrônicos</option>
                <option value="2">Móveis</option>
                <option value="3">Roupas</option>
                <option value="4">Livros</option>
                <option value="5">Esportes</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Cidade</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Estado</label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Fotos (até 5)</label>
            <div className="photo-input-group">
              <input
                type="text"
                value={photoInput}
                onChange={(e) => setPhotoInput(e.target.value)}
                placeholder="Cole a URL da foto"
              />
              <button
                type="button"
                onClick={handleAddPhoto}
                className="btn-add-photo"
              >
                Adicionar Foto
              </button>
            </div>
            {formData.photos.length > 0 && (
              <div className="photos-preview">
                {formData.photos.map((photo, index) => (
                  <div key={index} className="photo-item">
                    <img src={photo} alt={`Foto ${index + 1}`} />
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(index)}
                      className="btn-remove"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button type="submit" disabled={submitting} className="btn-submit">
            {submitting ? 'Atualizando...' : 'Atualizar Anúncio'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditAdPage;
