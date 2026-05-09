import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../App';
import api from '../api';

interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  photos: string;
  isSold: boolean;
  category: { id: string; name: string };
  user: { id: string; name: string; avatar?: string; createdAt: string };
  reviews: Array<{
    id: string;
    rating: number;
    comment: string;
    buyer: { id: string; name: string };
    createdAt: string;
  }>;
  createdAt: string;
}

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPhoto, setCurrentPhoto] = useState(0);
  const [message, setMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const response = await api.get(`/listings/${id}`);
        setListing(response.data);
      } catch (error) {
        navigate('/');
      }
      setLoading(false);
    };
    fetchListing();
  }, [id, navigate]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    setSendingMessage(true);
    try {
      await api.post('/messages', {
        listingId: listing!.id,
        receiverId: listing!.user.id,
        content: message
      });
      setMessage('');
      alert('Mensagem enviada com sucesso!');
      navigate('/messages');
    } catch (error) {
      alert('Erro ao enviar mensagem');
    }
    setSendingMessage(false);
  };

  const handleMarkSold = async () => {
    if (!confirm('Marcar este anúncio como vendido?')) return;
    
    try {
      await api.post(`/listings/${id}/sold`);
      setListing(prev => prev ? { ...prev, isSold: true } : null);
    } catch (error) {
      alert('Erro ao marcar como vendido');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Tem certeza que deseja excluir este anúncio?')) return;
    
    try {
      await api.delete(`/listings/${id}`);
      navigate('/my-listings');
    } catch (error) {
      alert('Erro ao excluir anúncio');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/reviews', {
        listingId: id,
        sellerId: listing!.user.id,
        rating: reviewRating,
        comment: reviewComment
      });
      setShowReviewForm(false);
      setReviewComment('');
      // Refresh listing
      const response = await api.get(`/listings/${id}`);
      setListing(response.data);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Erro ao enviar avaliação');
    }
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  if (!listing) {
    return <div className="container">Anúncio não encontrado</div>;
  }

  const photos = JSON.parse(listing.photos || '[]');
  const isOwner = user?.id === listing.user.id;
  const canReview = user && listing.isSold && !isOwner;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  return (
    <div className="page">
      <div className="container">
        <div className="grid grid-2" style={{ gap: '2rem' }}>
          {/* Photos */}
          <div>
            {photos.length > 0 ? (
              <>
                <img
                  src={photos[currentPhoto]}
                  alt={listing.title}
                  style={{ width: '100%', height: 400, objectFit: 'cover', borderRadius: '0.75rem' }}
                />
                {photos.length > 1 && (
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                    {photos.map((photo: string, index: number) => (
                      <img
                        key={index}
                        src={photo}
                        alt={`${listing.title} ${index + 1}`}
                        onClick={() => setCurrentPhoto(index)}
                        style={{
                          width: 80,
                          height: 80,
                          objectFit: 'cover',
                          borderRadius: '0.5rem',
                          cursor: 'pointer',
                          border: index === currentPhoto ? '2px solid var(--primary)' : '2px solid transparent'
                        }}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div style={{
                width: '100%',
                height: 400,
                background: 'var(--background)',
                borderRadius: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <span style={{ color: 'var(--text-light)' }}>Sem fotos</span>
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            {listing.isSold && (
              <div className="badge badge-danger" style={{ marginBottom: '0.5rem' }}>
                VENDIDO
              </div>
            )}
            
            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{listing.title}</h1>
            <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1rem' }}>
              {formatPrice(listing.price)}
            </p>
            
            <span className="badge badge-primary">{listing.category.name}</span>

            <div style={{ margin: '1.5rem 0', padding: '1rem', background: 'var(--background)', borderRadius: '0.5rem' }}>
              <h3 style={{ marginBottom: '0.5rem' }}>Descrição</h3>
              <p style={{ whiteSpace: 'pre-wrap' }}>{listing.description}</p>
            </div>

            {/* Seller Info */}
            <div className="card" style={{ padding: '1rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                {listing.user.avatar ? (
                  <img src={listing.user.avatar} alt="" className="avatar avatar-lg" />
                ) : (
                  <div className="avatar avatar-lg" style={{ background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
                    {listing.user.name[0]}
                  </div>
                )}
                <div>
                  <p style={{ fontWeight: 600 }}>{listing.user.name}</p>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>
                    Membro desde {new Date(listing.user.createdAt).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>

              {!isOwner && !listing.isSold && (
                <form onSubmit={handleSendMessage} style={{ marginTop: '1rem' }}>
                  <textarea
                    className="input"
                    placeholder="Enviar mensagem ao vendedor..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    rows={3}
                  />
                  <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }} disabled={sendingMessage}>
                    {sendingMessage ? 'Enviando...' : 'Enviar Mensagem'}
                  </button>
                </form>
              )}

              {isOwner && (
                <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                  <Link to={`/edit-listing/${listing.id}`} className="btn btn-secondary btn-sm">
                    Editar
                  </Link>
                  {!listing.isSold && (
                    <button onClick={handleMarkSold} className="btn btn-success btn-sm">
                      Marcar como Vendido
                    </button>
                  )}
                  <button onClick={handleDelete} className="btn btn-danger btn-sm">
                    Excluir
                  </button>
                </div>
              )}

              {canReview && (
                <div style={{ marginTop: '1rem' }}>
                  {!showReviewForm ? (
                    <button onClick={() => setShowReviewForm(true)} className="btn btn-primary btn-sm">
                      Avaliar Vendedor
                    </button>
                  ) : (
                    <form onSubmit={handleSubmitReview}>
                      <div className="form-group">
                        <label className="form-label">Nota</label>
                        <select
                          className="input"
                          value={reviewRating}
                          onChange={(e) => setReviewRating(parseInt(e.target.value))}
                        >
                          {[1,2,3,4,5].map(n => (
                            <option key={n} value={n}>{n} estrelas</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Comentário</label>
                        <textarea
                          className="input"
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          required
                          rows={3}
                        />
                      </div>
                      <button type="submit" className="btn btn-primary btn-sm">Enviar Avaliação</button>
                      <button type="button" onClick={() => setShowReviewForm(false)} className="btn btn-secondary btn-sm" style={{ marginLeft: '0.5rem' }}>Cancelar</button>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* Reviews */}
            {listing.reviews.length > 0 && (
              <div className="card" style={{ padding: '1rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Avaliações do Vendedor</h3>
                {listing.reviews.map(review => (
                  <div key={review.id} style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <strong>{review.buyer.name}</strong>
                      <span>{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>{review.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
