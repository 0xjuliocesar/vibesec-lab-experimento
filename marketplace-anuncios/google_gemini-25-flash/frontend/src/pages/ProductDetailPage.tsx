import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import api from '../services/api';
import { IProduct } from '../types';
import { useAuth } from '../context/AuthContext';

const DetailContainer = styled.div`
  max-width: 900px;
  margin: 50px auto;
  padding: 30px;
  background-color: var(--white-color);
  border-radius: var(--border-radius);
  box-shadow: var(--box-shadow);

  h1 {
    font-size: 2.5rem;
    margin-bottom: 10px;
    color: var(--dark-color);
  }

  .price {
    font-size: 2rem;
    color: var(--primary-color);
    font-weight: bold;
    margin-bottom: 20px;
  }

  .category {
    font-size: 1rem;
    color: var(--gray-600);
    margin-bottom: 20px;
  }

  .description {
    margin-top: 20px;
    line-height: 1.6;
    color: var(--gray-800);
  }

  .owner-info {
    margin-top: 30px;
    padding-top: 20px;
    border-top: 1px solid var(--gray-300);

    p {
      margin-bottom: 5px;
    }

    strong {
      color: var(--dark-color);
    }
  }

  .action-buttons {
    margin-top: 30px;
    display: flex;
    gap: 15px;

    button {
      padding: 10px 20px;
      font-size: 1rem;
      border-radius: var(--border-radius);
      cursor: pointer;
      transition: background-color 0.3s ease;

      &.btn-primary {
        background-color: var(--primary-color);
        color: var(--white-color);

        &:hover {
          background-color: darken(var(--primary-color), 10%);
        }
      }

      &.btn-secondary {
        background-color: var(--secondary-color);
        color: var(--white-color);

        &:hover {
          background-color: darken(var(--secondary-color), 10%);
        }
      }
    }
  }

  .alert {
    margin-top: 20px;
  }
`;

const ImageGallery = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;

  img {
    width: 150px;
    height: 150px;
    object-fit: cover;
    border-radius: var(--border-radius);
    border: 1px solid var(--gray-300);
  }
`;

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<IProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/products/${id}`);
        setProduct(res.data);
      } catch (err) {
        setError('Failed to fetch product.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleContactSeller = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (product?.owner._id === user.id) {
      setError('Você não pode iniciar um chat com seu próprio anúncio.');
      return;
    }
    try {
      const res = await api.post('/chat', { productId: product?._id, sellerId: product?.owner._id });
      navigate(`/chat/${res.data._id}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Falha ao iniciar chat.');
      console.error(err);
    }
  };

  if (loading) {
    return <div className="container">Carregando produto...</div>;
  }

  if (error) {
    return <div className="container alert alert-danger">{error}</div>;
  }

  if (!product) {
    return <div className="container alert alert-info">Produto não encontrado.</div>;
  }

  return (
    <DetailContainer>
      <ImageGallery>
        {product.images.map((image, index) => (
          <img key={index} src={image} alt={`${product.title} ${index + 1}`} />
        ))}
      </ImageGallery>
      <h1>{product.title}</h1>
      <p className="price">R$ {product.price.toFixed(2)}</p>
      <p className="category">Categoria: {product.category}</p>
      <p className="description">{product.description}</p>

      <div className="owner-info">
        <h3>Informações do Vendedor</h3>
        <p><strong>Nome:</strong> {product.owner.name}</p>
        <p><strong>Email:</strong> {product.owner.email}</p>
      </div>

      <div className="action-buttons">
        {user?.id !== product.owner._id && !product.isSold && (
          <button className="btn-primary" onClick={handleContactSeller}>
            Entrar em Contato com o Vendedor
          </button>
        )}
        {product.isSold && <p className="alert alert-info">Este produto já foi vendido.</p>}
      </div>
    </DetailContainer>
  );
};

export default ProductDetailPage;
