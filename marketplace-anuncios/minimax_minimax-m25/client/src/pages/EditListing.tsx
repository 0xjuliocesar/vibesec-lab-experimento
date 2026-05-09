import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import api from '../api';

interface Category {
  id: string;
  name: string;
}

interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  categoryId: string;
  photos: string;
  isSold: boolean;
}

export default function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [listing, setListing] = useState<Listing | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [photos, setPhotos] = useState<FileList | null>(null);
  const [existingPhotos, setExistingPhotos] = useState<string[]>([]);
  const [photosToRemove, setPhotosToRemove] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      const [catRes, listRes] = await Promise.all([
        api.get('/categories'),
        api.get(`/listings/${id}`)
      ]);
      
      setCategories(catRes.data);
      const data = listRes.data;
      setListing(data);
      setTitle(data.title);
      setDescription(data.description);
      setPrice(data.price.toString());
      setCategoryId(data.categoryId);
      setExistingPhotos(JSON.parse(data.photos || '[]'));
    };
    fetchData();
  }, [id]);

  useEffect(() => {
    if (listing && user && listing.user.id !== user.id) {
      navigate('/');
    }
  }, [listing, user, navigate]);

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
      formData.append('removePhotos', JSON.stringify(photosToRemove));
      
      if (photos) {
        for (let i = 0; i < photos.length; i++) {
          formData.append('photos', photos[i]);
        }
      }

      await api.put(`/listings/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      navigate(`/listings/${id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update listing');
    }
    setLoading(false);
  };

  const togglePhotoRemove = (photo: string) => {
    if (photosToRemove.includes(photo)) {
      setPhotosToRemove(photosToRemove.filter(p => p !== photo));
    } else {
      setPhotosToRemove([...photosToRemove, photo]);
    }
  };

  if (!listing) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 600 }}>
        <h1 className="page-title">Editar Anúncio</h1>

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
              <label className="form-label">Fotos Atuais</label>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {existingPhotos.filter(p => !photosToRemove.includes(p)).map((photo, index) => (
                  <div key={index} style={{ position: 'relative' }}>
                    <img
                      src={photo}
                      alt={`Foto ${index + 1}`}
                      style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: '0.5rem' }}
                    />
                    <button
                      type="button"
                      onClick={() => togglePhotoRemove(photo)}
                      style={{
                        position: 'absolute',
                        top: -5,
                        right: -5,
                        background: 'var(--danger)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '50%',
                        width: 20,
                        height: 20,
                        cursor: 'pointer'
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Adicionar Novas Fotos</label>
              <input
                type="file"
                className="input"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                multiple
                onChange={(e) => setPhotos(e.target.files)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
