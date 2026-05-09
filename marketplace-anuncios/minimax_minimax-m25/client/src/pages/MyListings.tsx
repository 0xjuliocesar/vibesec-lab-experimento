import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

interface Listing {
  id: string;
  title: string;
  price: number;
  photos: string;
  isSold: boolean;
  isActive: boolean;
  category: { name: string };
  createdAt: string;
}

export default function MyListings() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/listings/my/listings').then(res => {
      setListings(res.data);
      setLoading(false);
    });
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div className="page">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h1 className="page-title" style={{ marginBottom: 0 }}>Meus Anúncios</h1>
          <Link to="/create-listing" className="btn btn-primary">
            + Novo Anúncio
          </Link>
        </div>

        {listings.length === 0 ? (
          <div className="empty">
            <h3>Você ainda não tem anúncios</h3>
            <p>Crie seu primeiro anúncio para começar a vender!</p>
            <Link to="/create-listing" className="btn btn-primary" style={{ marginTop: '1rem' }}>
              Criar Anúncio
            </Link>
          </div>
        ) : (
          <div className="card">
            <table className="table">
              <thead>
                <tr>
                  <th>Foto</th>
                  <th>Título</th>
                  <th>Preço</th>
                  <th>Categoria</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {listings.map(listing => {
                  const photos = JSON.parse(listing.photos || '[]');
                  const mainPhoto = photos[0] || 'https://via.placeholder.com/60?text=Sem+Foto';
                  
                  return (
                    <tr key={listing.id}>
                      <td>
                        <img
                          src={mainPhoto}
                          alt=""
                          style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: '0.25rem' }}
                        />
                      </td>
                      <td>
                        <Link to={`/listings/${listing.id}`} style={{ fontWeight: 500 }}>
                          {listing.title}
                        </Link>
                      </td>
                      <td>{formatPrice(listing.price)}</td>
                      <td>{listing.category.name}</td>
                      <td>
                        {listing.isSold ? (
                          <span className="badge badge-danger">Vendido</span>
                        ) : listing.isActive ? (
                          <span className="badge badge-success">Ativo</span>
                        ) : (
                          <span className="badge badge-primary">Inativo</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <Link to={`/listings/${listing.id}`} className="btn btn-secondary btn-sm">
                            Ver
                          </Link>
                          <Link to={`/edit-listing/${listing.id}`} className="btn btn-secondary btn-sm">
                            Editar
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
