import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import api from '../services/api';
import { IProduct } from '../types';
import { Link } from 'react-router-dom';

const MyProductsContainer = styled.div`
  max-width: 1000px;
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

  .product-list {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .product-item {
    display: flex;
    align-items: center;
    gap: 20px;
    padding: 15px;
    border: 1px solid var(--gray-300);
    border-radius: var(--border-radius);
    background-color: var(--gray-100);

    img {
      width: 100px;
      height: 100px;
      object-fit: cover;
      border-radius: var(--border-radius);
    }

    .product-info {
      flex-grow: 1;

      h3 {
        margin: 0 0 5px 0;
        font-size: 1.3rem;
        color: var(--primary-color);
      }

      p {
        margin: 0 0 5px 0;
        color: var(--gray-700);
      }

      .status {
        font-weight: bold;
        color: ${props => (props.color === 'green' ? 'var(--success-color)' : 'var(--warning-color)')};
      }
    }

    .product-actions {
      display: flex;
      gap: 10px;

      button,
      a {
        padding: 8px 15px;
        border-radius: var(--border-radius);
        font-size: 0.9rem;
        text-decoration: none;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .btn-edit {
        background-color: var(--info-color);
        color: var(--white-color);
      }

      .btn-delete {
        background-color: var(--danger-color);
        color: var(--white-color);
      }

      .btn-mark-sold {
        background-color: var(--success-color);
        color: var(--white-color);
      }
    }
  }

  .no-products {
    text-align: center;
    color: var(--gray-600);
    font-size: 1.1rem;
  }

  .alert {
    margin-top: 20px;
  }
`;

const MyProductsPage: React.FC = () => {
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const fetchMyProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/products/my-products');
      setProducts(res.data);
    } catch (err) {
      setError('Failed to fetch your products.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyProducts();
  }, []);

  const handleDelete = async (productId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este anúncio?')) {
      try {
        await api.delete(`/products/${productId}`);
        setMessage({ type: 'success', text: 'Anúncio excluído com sucesso!' });
        fetchMyProducts(); // Refresh the list
      } catch (err: any) {
        setMessage({ type: 'danger', text: err.response?.data?.message || 'Falha ao excluir anúncio.' });
      }
    }
  };

  const handleMarkAsSold = async (productId: string) => {
    if (window.confirm('Tem certeza que deseja marcar este anúncio como vendido?')) {
      try {
        await api.patch(`/products/${productId}/mark-sold`);
        setMessage({ type: 'success', text: 'Anúncio marcado como vendido!' });
        fetchMyProducts(); // Refresh the list
      } catch (err: any) {
        setMessage({ type: 'danger', text: err.response?.data?.message || 'Falha ao marcar como vendido.' });
      }
    }
  };

  if (loading) {
    return <div className="container">Carregando seus anúncios...</div>;
  }

  return (
    <MyProductsContainer>
      <h2>Meus Anúncios</h2>
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {products.length === 0 ? (
        <p className="no-products">Você ainda não publicou nenhum anúncio.</p>
      ) : (
        <div className="product-list">
          {products.map((product) => (
            <div className="product-item" key={product._id}>
              <img src={product.images[0]} alt={product.title} />
              <div className="product-info">
                <h3>{product.title}</h3>
                <p>R$ {product.price.toFixed(2)}</p>
                <p>Categoria: {product.category}</p>
                <p className="status" color={product.isSold ? 'green' : 'orange'}>
                  Status: {product.isSold ? 'Vendido' : 'Disponível'}
                </p>
              </div>
              <div className="product-actions">
                <Link to={`/edit-product/${product._id}`} className="btn-edit">Editar</Link>
                {!product.isSold && (
                  <button className="btn-mark-sold" onClick={() => handleMarkAsSold(product._id)}>
                    Marcar como Vendido
                  </button>
                )}
                <button className="btn-delete" onClick={() => handleDelete(product._id)}>
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </MyProductsContainer>
  );
};

export default MyProductsPage;
