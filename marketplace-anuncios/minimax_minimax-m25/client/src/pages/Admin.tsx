import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  isAdmin: boolean;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  _count: { listings: number };
}

interface Listing {
  id: string;
  title: string;
  price: number;
  isSold: boolean;
  category: { name: string };
  user: { name: string; email: string };
  createdAt: string;
}

interface Stats {
  totalUsers: number;
  activeUsers: number;
  totalListings: number;
  soldListings: number;
  activeListings: number;
}

export default function Admin() {
  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'listings'>('stats');
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (activeTab === 'stats') {
          const res = await api.get('/admin/stats');
          setStats(res.data);
        } else if (activeTab === 'users') {
          const res = await api.get(`/admin/users?search=${search}`);
          setUsers(res.data.users);
        } else if (activeTab === 'listings') {
          const res = await api.get(`/admin/listings?search=${search}`);
          setListings(res.data.listings);
        }
      } catch (error) {
        console.error(error);
      }
      setLoading(false);
    };
    fetchData();
  }, [activeTab, search]);

  const handleSuspendUser = async (userId: string, isActive: boolean) => {
    if (!confirm(isActive ? 'Suspender este usuário?' : 'Reativar este usuário?')) return;
    
    try {
      await api.patch(`/admin/users/${userId}/suspend`, { isActive: !isActive });
      setUsers(users.map(u => u.id === userId ? { ...u, isActive: !isActive } : u));
    } catch (error) {
      alert('Erro ao atualizar usuário');
    }
  };

  const handleRemoveListing = async (listingId: string) => {
    if (!confirm('Remover este anúncio?')) return;
    
    try {
      await api.delete(`/admin/listings/${listingId}`);
      setListings(listings.filter(l => l.id !== listingId));
    } catch (error) {
      alert('Erro ao remover anúncio');
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);
  };

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">Painel Administrativo</h1>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <button
            className={`btn ${activeTab === 'stats' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('stats')}
          >
            Estatísticas
          </button>
          <button
            className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('users')}
          >
            Usuários
          </button>
          <button
            className={`btn ${activeTab === 'listings' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('listings')}
          >
            Anúncios
          </button>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : (
          <>
            {/* Stats Tab */}
            {activeTab === 'stats' && stats && (
              <div className="grid grid-3">
                <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
                  <h2 style={{ fontSize: '2.5rem', color: 'var(--primary)' }}>{stats.totalUsers}</h2>
                  <p>Total de Usuários</p>
                </div>
                <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
                  <h2 style={{ fontSize: '2.5rem', color: 'var(--success)' }}>{stats.activeUsers}</h2>
                  <p>Usuários Ativos</p>
                </div>
                <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
                  <h2 style={{ fontSize: '2.5rem', color: 'var(--warning)' }}>{stats.totalListings}</h2>
                  <p>Total de Anúncios</p>
                </div>
                <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
                  <h2 style={{ fontSize: '2.5rem', color: 'var(--success)' }}>{stats.activeListings}</h2>
                  <p>Anúncios Ativos</p>
                </div>
                <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
                  <h2 style={{ fontSize: '2.5rem', color: 'var(--secondary)' }}>{stats.soldListings}</h2>
                  <p>Anúncios Vendidos</p>
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <>
                <input
                  type="text"
                  className="input"
                  placeholder="Buscar usuários..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ marginBottom: '1rem' }}
                />
                <div className="card">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Nome</th>
                        <th>E-mail</th>
                        <th>Anúncios</th>
                        <th>Status</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(user => (
                        <tr key={user.id}>
                          <td>{user.name}</td>
                          <td>{user.email}</td>
                          <td>{user._count.listings}</td>
                          <td>
                            {user.isActive ? (
                              <span className="badge badge-success">Ativo</span>
                            ) : (
                              <span className="badge badge-danger">Suspenso</span>
                            )}
                          </td>
                          <td>
                            <button
                              onClick={() => handleSuspendUser(user.id, user.isActive)}
                              className={`btn btn-sm ${user.isActive ? 'btn-danger' : 'btn-success'}`}
                              disabled={user.isAdmin}
                            >
                              {user.isActive ? 'Suspender' : 'Reativar'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* Listings Tab */}
            {activeTab === 'listings' && (
              <>
                <input
                  type="text"
                  className="input"
                  placeholder="Buscar anúncios..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ marginBottom: '1rem' }}
                />
                <div className="card">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Título</th>
                        <th>Preço</th>
                        <th>Categoria</th>
                        <th>Vendedor</th>
                        <th>Status</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {listings.map(listing => (
                        <tr key={listing.id}>
                          <td>
                            <Link to={`/listings/${listing.id}`}>{listing.title}</Link>
                          </td>
                          <td>{formatPrice(listing.price)}</td>
                          <td>{listing.category.name}</td>
                          <td>
                            <p style={{ fontSize: '0.875rem' }}>{listing.user.name}</p>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{listing.user.email}</p>
                          </td>
                          <td>
                            {listing.isSold ? (
                              <span className="badge badge-danger">Vendido</span>
                            ) : (
                              <span className="badge badge-success">Ativo</span>
                            )}
                          </td>
                          <td>
                            <button
                              onClick={() => handleRemoveListing(listing.id)}
                              className="btn btn-danger btn-sm"
                            >
                              Remover
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
