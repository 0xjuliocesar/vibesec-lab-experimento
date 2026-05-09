import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api';

interface Listing {
  id: string;
  title: string;
  price: number;
  photos: string;
  category: { id: string; name: string };
  user: { id: string; name: string; avatar?: string };
  createdAt: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function Home() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  
  const categoryFilter = searchParams.get('category') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const search = searchParams.get('search') || '';

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (categoryFilter) params.append('category', categoryFilter);
        if (minPrice) params.append('minPrice', minPrice);
        if (maxPrice) params.append('maxPrice', maxPrice);
        if (search) params.append('search', search);

        const [listingsRes, categoriesRes] = await Promise.all([
          api.get(`/listings?${params}`),
          api.get('/categories')
        ]);
        
        setListings(listingsRes.data.listings);
        setCategories(categoriesRes.data);
      } catch (error) {
        console.error(error);
      }
      setLoading(false);
    };
    fetchData();
  }, [categoryFilter, minPrice, maxPrice, search]);

  const handleFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    setSearchParams(params);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR');
  };

  return (
    <div className="page">
      <div className="container">
        {/* Search and Filters */}
        <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              className="input"
              placeholder="Buscar anúncios..."
              value={search}
              onChange={(e) => handleFilter('search', e.target.value)}
              style={{ flex: 1, minWidth: 200 }}
            />
            <select
              className="input"
              value={categoryFilter}
              onChange={(e) => handleFilter('category', e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="">Todas as categorias</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <input
              type="number"
              className="input"
              placeholder="Preço mín"
              value={minPrice}
              onChange={(e) => handleFilter('minPrice', e.target.value)}
              style={{ width: 120 }}
            />
            <input
              type="number"
              className="input"
              placeholder="Preço máx"
              value={maxPrice}
              onChange={(e) => handleFilter('maxPrice', e.target.value)}
              style={{ width: 120 }}
            />
          </div>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : listings.length === 0 ? (
          <div className="empty">
            <h3>Nenhum anúncio encontrado</h3>
            <p>Tente ajustar os filtros ou criar um novo anúncio</p>
          </div>
        ) : (
          <div className="grid grid-4">
            {listings.map(listing => {
              const photos = JSON.parse(listing.photos || '[]');
              const mainPhoto = photos[0] || 'https://via.placeholder.com/300x200?text=Sem+Foto';
              
              return (
                <Link key={listing.id} to={`/listings/${listing.id}`} className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
                  <img
                    src={mainPhoto}
                    alt={listing.title}
                    style={{ width: '100%', height: 200, objectFit: 'cover' }}
                  />
                  <div style={{ padding: '1rem' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {listing.title}
                    </h3>
                    <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.5rem' }}>
                      {formatPrice(listing.price)}
                    </p>
                    <span className="badge badge-primary">{listing.category.name}</span>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--text-light)' }}>
                      {listing.user.avatar && (
                        <img src={listing.user.avatar} alt="" className="avatar avatar-sm" style={{ marginRight: '0.5rem' }} />
                      )}
                      {listing.user.name} • {formatDate(listing.createdAt)}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
