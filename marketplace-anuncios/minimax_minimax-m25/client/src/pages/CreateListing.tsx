import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

interface Category {
  id: string;
  name: string;
}

export default function CreateListing() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [photos, setPhotos] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('categoryId', categoryId);
      
      if (photos) {
        for (let i = 0; i < photos.length; i++) {
          formData.append('photos', photos[i]);
        }
      }

      const response = await api.post('/listings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      navigate(`/listings/${response.data.id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create listing');
    }
    setLoading(false);
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 600 }}>
        <h1 className="page-title">Criar Novo Anúncio</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="card" style={{ padding: '2rem' }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Título</label>
              <input
                type="text"
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="Ex: iPhone 13 Pro Max 256GB"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Descrição</label>
              <textarea
                className="input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={5}
                placeholder="Descreva seu produto em detalhes..."
              />
            </div>

            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Preço (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  className="input"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  min="0"
                  placeholder="0.00"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Categoria</label>
                <select
                  className="input"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                >
                  <option value="">Selecione...</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Fotos (máximo 5)</label>
              <input
                type="file"
                className="input"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                multiple
                onChange={(e) => setPhotos(e.target.files)}
              />
              <small style={{ color: 'var(--text-light)' }}>
                Formatos aceitos: JPEG, JPG, PNG, WebP. Máximo 5MB por arquivo.
              </small>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Publicando...' : 'Publicar Anúncio'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
