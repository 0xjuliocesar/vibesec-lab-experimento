import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import api from '../services/api';
import { IUser, IProduct } from '../types';

const AdminDashboardContainer = styled.div`
  max-width: 1200px;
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

  .section {
    margin-bottom: 40px;
    padding-bottom: 30px;
    border-bottom: 1px solid var(--gray-300);

    &:last-child {
      border-bottom: none;
      padding-bottom: 0;
      margin-bottom: 0;
    }

    h3 {
      margin-bottom: 20px;
      color: var(--primary-color);
    }
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 20px;

    th,
    td {
      padding: 12px 15px;
      border: 1px solid var(--gray-300);
      text-align: left;
    }

    th {
      background-color: var(--gray-200);
      font-weight: bold;
      color: var(--dark-color);
    }

    tr:nth-child(even) {
      background-color: var(--gray-100);
    }

    button {
      padding: 6px 12px;
      font-size: 0.9rem;
      border-radius: var(--border-radius);
      cursor: pointer;
      margin-right: 5px;

      &.btn-suspend {
        background-color: var(--warning-color);
        color: var(--dark-color);
      }

      &.btn-delete {
        background-color: var(--danger-color);
        color: var(--white-color);
      }

      &.btn-unsuspend {
        background-color: var(--success-color);
        color: var(--white-color);
      }
    }

    img {
      width: 50px;
      height: 50px;
      object-fit: cover;
      border-radius: var(--border-radius);
    }
  }

  .alert {
    margin-top: 20px;
  }
`;

const AdminDashboardPage: React.FC = () => {
  const [users, setUsers] = useState<IUser[]>([]);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch users.');
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const res = await api.get('/admin/products');
      setProducts(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch products.');
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchProducts();
  }, []);

  const handleSuspendUser = async (userId: string, isSuspended: boolean) => {
    if (window.confirm(`Tem certeza que deseja ${isSuspended ? 'desuspender' : 'suspender'} este usuário?`)) {
      try {
        const res = await api.put(`/admin/users/${userId}/suspend`);
        setMessage({ type: 'success', text: res.data.message });
        fetchUsers();
      } catch (err: any) {
        setMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to update user suspension status.' });
      }
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este usuário e todos os seus anúncios?')) {
      try {
        const res = await api.delete(`/admin/users/${userId}`);
        setMessage({ type: 'success', text: res.data.message });
        fetchUsers();
        fetchProducts(); // Products associated with user might be deleted
      } catch (err: any) {
        setMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to delete user.' });
      }
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (window.confirm('Tem certeza que deseja remover este anúncio?')) {
      try {
        const res = await api.delete(`/admin/products/${productId}`);
        setMessage({ type: 'success', text: res.data.message });
        fetchProducts();
      } catch (err: any) {
        setMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to delete product.' });
      }
    }
  };

  return (
    <AdminDashboardContainer>
      <h2>Painel Administrativo</h2>
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="section">
        <h3>Gerenciar Usuários</h3>
        {loadingUsers ? (
          <p>Carregando usuários...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>Email</th>
                <th>Status</th>
                <th>Função</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>{user._id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.isSuspended ? 'Suspenso' : 'Ativo'}</td>
                  <td>{user.role}</td>
                  <td>
                    <button
                      className={user.isSuspended ? 'btn-unsuspend' : 'btn-suspend'}
                      onClick={() => handleSuspendUser(user._id, user.isSuspended)}
                    >
                      {user.isSuspended ? 'Desuspender' : 'Suspender'}
                    </button>
                    <button className="btn-delete" onClick={() => handleDeleteUser(user._id)}>
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="section">
        <h3>Gerenciar Anúncios</h3>
        {loadingProducts ? (
          <p>Carregando anúncios...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Imagem</th>
                <th>Título</th>
                <th>Preço</th>
                <th>Vendedor</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id}>
                  <td>{product._id}</td>
                  <td><img src={product.images[0]} alt={product.title} /></td>
                  <td>{product.title}</td>
                  <td>R$ {product.price.toFixed(2)}</td>
                  <td>{product.owner.name} ({product.owner.email})</td>
                  <td>{product.isSold ? 'Vendido' : 'Disponível'}</td>
                  <td>
                    <button className="btn-delete" onClick={() => handleDeleteProduct(product._id)}>
                      Remover
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminDashboardContainer>
  );
};

export default AdminDashboardPage;
